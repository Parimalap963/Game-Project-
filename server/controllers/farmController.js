import { query } from '../config/db.js';

/**
 * List all farms owned by the authenticated user
 */
export async function getFarms(req, res) {
  try {
    const userId = req.userId;
    const farmsRes = await query(
      `SELECT id, farm_name, location, total_area_acres, created_at
       FROM farms
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      farms: farmsRes.rows.map(f => ({
        id: f.id,
        farmName: f.farm_name,
        location: f.location,
        totalAreaAcres: Number(f.total_area_acres),
        createdAt: f.created_at
      }))
    });
  } catch (err) {
    console.error('Error fetching farms:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve farms.'
    });
  }
}

/**
 * Create a new farm record
 */
export async function createFarm(req, res) {
  try {
    const userId = req.userId;
    const { farmName, location, totalAreaAcres } = req.body;

    const insertRes = await query(
      `INSERT INTO farms (user_id, farm_name, location, total_area_acres)
       VALUES ($1, $2, $3, $4)
       RETURNING id, farm_name, location, total_area_acres, created_at`,
      [userId, farmName.trim(), location.trim(), Number(totalAreaAcres)]
    );

    const farm = insertRes.rows[0];

    return res.status(201).json({
      success: true,
      message: 'Farm created successfully.',
      farm: {
        id: farm.id,
        farmName: farm.farm_name,
        location: farm.location,
        totalAreaAcres: Number(farm.total_area_acres),
        createdAt: farm.created_at
      }
    });
  } catch (err) {
    console.error('Error creating farm:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create farm record.'
    });
  }
}

