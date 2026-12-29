import { query } from '../config/db.js';
import { analyzeCropTelemetryAndImage } from '../services/geminiService.js';

/**
 * Submit crop telemetry and leaf image for Gemini AI analysis & save diagnosis
 */
export async function analyzeAndCreateAdvisory(req, res) {
  try {
    const userId = req.userId;
    const {
      cropName,
      growthStage,
      soilType,
      soilPh,
      irrigationMethod,
      observedSymptoms,
      imageBase64,
      farmId
    } = req.body;

    console.log(`🌾 Processing AI Diagnostic Scan for User ${userId}: Crop=${cropName}, Stage=${growthStage}, Soil=${soilType}`);

    // Call Gemini Multimodal Service
    const aiDiagnosis = await analyzeCropTelemetryAndImage({
      cropName,
      growthStage,
      soilType,
      soilPh,
      irrigationMethod,
      observedSymptoms,
      imageBase64
    });

    // Check if farmId belongs to user if provided
    let verifiedFarmId = null;
    if (farmId) {
      const farmCheck = await query('SELECT id FROM farms WHERE id = $1 AND user_id = $2', [farmId, userId]);
      if (farmCheck.rows.length > 0) {
        verifiedFarmId = farmId;
      }
    }

    // Prepare image storage reference:
    // If imageBase64 is passed, store directly or as data URI.
    // In production this could also upload to Supabase Storage bucket.
    const imageUrl = imageBase64 || null;

    // Insert into advisories table
    const insertRes = await query(
      `INSERT INTO advisories (
        user_id, farm_id, crop_name, growth_stage, soil_type,
        soil_ph, irrigation_method, observed_symptoms, image_url, ai_diagnosis_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        userId,
        verifiedFarmId,
        cropName.trim(),
        growthStage,
        soilType,
        Number(soilPh),
        irrigationMethod,
        observedSymptoms.trim(),
        imageUrl,
        JSON.stringify(aiDiagnosis)
      ]
    );

    const savedAdvisory = insertRes.rows[0];

    // Format output
    return res.status(201).json({
      success: true,
      message: 'Crop advisory analysis completed successfully.',
      advisory: {
        id: savedAdvisory.id,
        userId: savedAdvisory.user_id,
        farmId: savedAdvisory.farm_id,
        cropName: savedAdvisory.crop_name,
        growthStage: savedAdvisory.growth_stage,
        soilType: savedAdvisory.soil_type,
        soilPh: Number(savedAdvisory.soil_ph),
        irrigationMethod: savedAdvisory.irrigation_method,
        observedSymptoms: savedAdvisory.observed_symptoms,
        imageUrl: savedAdvisory.image_url,
        aiDiagnosis: typeof savedAdvisory.ai_diagnosis_json === 'string'
          ? JSON.parse(savedAdvisory.ai_diagnosis_json)
          : savedAdvisory.ai_diagnosis_json,
        createdAt: savedAdvisory.created_at
      }
    });

  } catch (err) {
    console.error('Error during advisory analysis & storage:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process crop advisory diagnosis.',
      error: err.message
    });
  }
}

/**
 * Get paginated list of advisories with search & filters
 */
export async function getAdvisories(req, res) {
  try {
    const userId = req.userId;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const search = req.query.search ? req.query.search.trim().toLowerCase() : null;
    const crop = req.query.crop ? req.query.crop.trim() : null;
    const severity = req.query.severity ? req.query.severity.trim() : null;
    const soilType = req.query.soilType ? req.query.soilType.trim() : null;

    // Fetch records
    const result = await query(
      `SELECT 
        a.id, a.user_id, a.farm_id, a.crop_name, a.growth_stage, a.soil_type,
        a.soil_ph, a.irrigation_method, a.observed_symptoms, a.image_url,
        a.ai_diagnosis_json, a.created_at,
        f.farm_name, f.location as farm_location
      FROM advisories a
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE a.user_id = $1
      ORDER BY a.created_at DESC`,
      [userId]
    );

    let allRows = result.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      farmId: r.farm_id,
      farmName: r.farm_name || 'Individual Plot',
      farmLocation: r.farm_location,
      cropName: r.crop_name,
      growthStage: r.growth_stage,
      soilType: r.soil_type,
      soilPh: Number(r.soil_ph),
      irrigationMethod: r.irrigation_method,
      observedSymptoms: r.observed_symptoms,
      imageUrl: r.image_url,
      aiDiagnosis: typeof r.ai_diagnosis_json === 'string'
        ? JSON.parse(r.ai_diagnosis_json)
        : r.ai_diagnosis_json,
      createdAt: r.created_at
    }));

    // Client-level filters
    if (search) {
      allRows = allRows.filter(item => {
        const cName = item.cropName?.toLowerCase() || '';
        const sym = item.observedSymptoms?.toLowerCase() || '';
        const condition = item.aiDiagnosis?.identifiedCondition?.toLowerCase() || '';
        return cName.includes(search) || sym.includes(search) || condition.includes(search);
      });
    }

    if (crop && crop !== 'All') {
      allRows = allRows.filter(item => item.cropName.toLowerCase() === crop.toLowerCase());
    }

    if (severity && severity !== 'All') {
      allRows = allRows.filter(item => item.aiDiagnosis?.severityLevel?.toLowerCase() === severity.toLowerCase());
    }

    if (soilType && soilType !== 'All') {
      allRows = allRows.filter(item => item.soilType.toLowerCase() === soilType.toLowerCase());
    }

    const total = allRows.length;
    const paginated = allRows.slice(offset, offset + limit);

    return res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.error('Error fetching advisories:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve advisories.'
    });
  }
}

/**
 * Get specific advisory by ID
 */
export async function getAdvisoryById(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const result = await query(
      `SELECT 
        a.id, a.user_id, a.farm_id, a.crop_name, a.growth_stage, a.soil_type,
        a.soil_ph, a.irrigation_method, a.observed_symptoms, a.image_url,
        a.ai_diagnosis_json, a.created_at,
        f.farm_name, f.location as farm_location
      FROM advisories a
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE a.id = $1 AND a.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Crop advisory report not found or you do not have permission to view it.'
      });
    }

    const r = result.rows[0];
    const advisory = {
      id: r.id,
      userId: r.user_id,
      farmId: r.farm_id,
      farmName: r.farm_name || 'Individual Plot',
      farmLocation: r.farm_location,
      cropName: r.crop_name,
      growthStage: r.growth_stage,
      soilType: r.soil_type,
      soilPh: Number(r.soil_ph),
      irrigationMethod: r.irrigation_method,
      observedSymptoms: r.observed_symptoms,
      imageUrl: r.image_url,
      aiDiagnosis: typeof r.ai_diagnosis_json === 'string'
        ? JSON.parse(r.ai_diagnosis_json)
        : r.ai_diagnosis_json,
      createdAt: r.created_at
    };

    return res.status(200).json({
      success: true,
      advisory
    });

  } catch (err) {
    console.error('Error fetching advisory by id:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve advisory report.'
    });
  }
}

/**
 * Delete an advisory report
 */
export async function deleteAdvisory(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const result = await query(
      'DELETE FROM advisories WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Crop advisory deleted successfully.'
    });

  } catch (err) {
    console.error('Error deleting advisory:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete advisory report.'
    });
  }
}

/**
 * Summary Stats for User Dashboard
 */
export async function getDashboardStats(req, res) {
  try {
    const userId = req.userId;

    const advRes = await query(
      'SELECT id, crop_name, ai_diagnosis_json, created_at FROM advisories WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    const farmsRes = await query(
      'SELECT count(*) as count FROM farms WHERE user_id = $1',
      [userId]
    );

    const totalScans = advRes.rows.length;
    let criticalAlerts = 0;
    let moderateIssues = 0;
    let lowIssues = 0;

    const cropCounts = {};

    advRes.rows.forEach(r => {
      const diag = typeof r.ai_diagnosis_json === 'string' ? JSON.parse(r.ai_diagnosis_json) : r.ai_diagnosis_json;
      const severity = diag?.severityLevel || 'Low';
      if (severity === 'Critical' || severity === 'High') {
        criticalAlerts++;
      } else if (severity === 'Moderate') {
        moderateIssues++;
      } else {
        lowIssues++;
      }

      const c = r.crop_name || 'Other';
      cropCounts[c] = (cropCounts[c] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalScans,
        criticalAlerts,
        moderateIssues,
        lowIssues,
        farmsCount: Number(farmsRes.rows[0]?.count || 0),
        topCrops: Object.entries(cropCounts).map(([name, count]) => ({ name, count })).slice(0, 5)
      }
    });

  } catch (err) {
    console.error('Error generating dashboard stats:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate dashboard statistics.'
    });
  }
}

