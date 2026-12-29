import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { Pool } = pg;

// In-Memory Fallback Store if PostgreSQL is not connected
class MemoryDatabase {
  constructor() {
    this.users = [
      {
        id: 'a1111111-1111-1111-1111-111111111111',
        full_name: 'Rajesh Patel',
        email: 'farmer@agriassist.ai',
        password_hash: '$2a$10$LYdqbOOqRVuxv8YPHybPKOCmlYeR7.5BZP2HjuBAkN1jmcFB7d75C', // Password123!
        role: 'farmer',
        created_at: new Date('2026-10-20T10:00:00Z'),
        updated_at: new Date('2026-10-20T10:00:00Z')
      },
      {
        id: 'b2222222-2222-2222-2222-222222222222',
        full_name: 'Dr. Elena Vance',
        email: 'agronomist@agriassist.ai',
        password_hash: '$2a$10$LYdqbOOqRVuxv8YPHybPKOCmlYeR7.5BZP2HjuBAkN1jmcFB7d75C', // Password123!
        role: 'agronomist',
        created_at: new Date('2026-10-20T10:00:00Z'),
        updated_at: new Date('2026-10-20T10:00:00Z')
      }
    ];

    this.farms = [
      {
        id: 'c3333333-3333-3333-3333-333333333333',
        user_id: 'a1111111-1111-1111-1111-111111111111',
        farm_name: 'Greenfield Organic Acreage',
        location: 'Nashik Valley, Maharashtra, India',
        total_area_acres: 18.5,
        created_at: new Date('2026-10-21T08:30:00Z')
      },
      {
        id: 'd4444444-4444-4444-4444-444444444444',
        user_id: 'a1111111-1111-1111-1111-111111111111',
        farm_name: 'Sunrise Riverbank Plots',
        location: 'Krishna Delta, Andhra Pradesh, India',
        total_area_acres: 12.0,
        created_at: new Date('2026-10-22T09:00:00Z')
      }
    ];

    this.advisories = [
      {
        id: 'e5555555-5555-5555-5555-555555555555',
        user_id: 'a1111111-1111-1111-1111-111111111111',
        farm_id: 'c3333333-3333-3333-3333-333333333333',
        crop_name: 'Tomato',
        growth_stage: 'Flowering',
        soil_type: 'Red',
        soil_ph: 6.4,
        irrigation_method: 'Drip',
        observed_symptoms: 'Concentric dark brown circular spots appearing on lower mature leaves with yellow chlorotic halos. Slight stem canker visible near soil line.',
        image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=800&q=80',
        ai_diagnosis_json: {
          diagnosisSummary: 'Classic presentation of Early Blight caused by fungal pathogen Alternaria solani, exacerbated by warm, humid microclimate.',
          confidenceScore: 0.94,
          severityLevel: 'Moderate',
          identifiedCondition: 'Early Blight (Alternaria solani)',
          immediateActions: [
            'Prune and discard infected lower canopy leaves immediately; do not compost them.',
            'Avoid overhead irrigation to keep foliage completely dry during nighttime.',
            'Ensure drip emitters are placed at least 15cm away from plant stems.'
          ],
          treatmentPlan: {
            organicRemedies: [
              'Foliar spray with Bacillus subtilis bio-fungicide (5 ml/L) at 7-day intervals.',
              'Cold-pressed neem seed oil formulation (3%) with emulsifier to coat leaf surfaces.'
            ],
            chemicalTreatments: [
              'Mancozeb 75% WP @ 2.5g/L preventive spray or Chlorothalonil 75% WP @ 2g/L.',
              'For progressive lesion spread: Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1 ml/L.'
            ]
          },
          preventiveMeasures: [
            'Install plastic or organic straw mulch to prevent soil-splash inoculum onto lower foliage.',
            'Practice a minimum 3-year crop rotation avoiding Solanaceae family (potato, eggplant, pepper).',
            'Maintain optimal plant spacing (60cm x 45cm) for maximum airflow.'
          ],
          fertilizerRecommendations: 'Soil pH 6.4 is within the optimal range. Balance high-nitrogen feeding with boosted Potassium (0-0-50 Potassium Sulfate @ 5g/plant) and Calcium Nitrate to reinforce plant cell walls against fungal penetration.'
        },
        created_at: new Date(Date.now() - 2 * 86400000)
      },
      {
        id: 'f6666666-6666-6666-6666-666666666666',
        user_id: 'a1111111-1111-1111-1111-111111111111',
        farm_id: 'd4444444-4444-4444-4444-444444444444',
        crop_name: 'Maize',
        growth_stage: 'Vegetative',
        soil_type: 'Black',
        soil_ph: 7.2,
        irrigation_method: 'Rainfed',
        observed_symptoms: 'Irregular skeletonized leaf whorls with heavy granular frass sawdust-like deposits. Young larvae observed burrowing deep within whorl.',
        image_url: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
        ai_diagnosis_json: {
          diagnosisSummary: 'Infestation of Fall Armyworm (Spodoptera frugiperda) at V4-V6 vegetative whorl stage with high risk to growing point.',
          confidenceScore: 0.96,
          severityLevel: 'High',
          identifiedCondition: 'Fall Armyworm (Spodoptera frugiperda)',
          immediateActions: [
            'Hand-pick egg masses and visible early larvae during early morning inspections.',
            'Apply dry soil/sand mixed with wood ash (5:1 ratio) directly into the whorl of affected plants to dehydrate caterpillars.',
            'Deploy pheromone lures at 5 traps per hectare for population surveillance.'
          ],
          treatmentPlan: {
            organicRemedies: [
              'Whorl application of Bacillus thuringiensis (Bt) kurstaki formulation @ 2g/L.',
              'Spray Metarhizium rileyi or Beauveria bassiana entomopathogenic fungi (1x10^8 spores/g) during overcast weather.'
            ],
            chemicalTreatments: [
              'Emamectin Benzoate 5% SG @ 0.4g/L directed accurately into the central whorl.',
              'Chlorantraniliprole 18.5% SC @ 0.3 ml/L for residual 14-day ovicidal and larvicidal protection.'
            ]
          },
          preventiveMeasures: [
            'Intercrop maize with Desmodium (push-pull strategy) or cowpeas to repel adult moths.',
            'Destroy stubble and perform deep summer ploughing to expose pupae to predatory birds.'
          ],
          fertilizerRecommendations: 'Apply split dose of Urea (45kg/ha) combined with Micronutrient Zinc Sulfate (25kg/ha basal) to accelerate vegetative canopy recovery.'
        },
        created_at: new Date(Date.now() - 5 * 86400000)
      },
      {
        id: '97777777-7777-7777-7777-777777777777',
        user_id: 'a1111111-1111-1111-1111-111111111111',
        farm_id: 'c3333333-3333-3333-3333-333333333333',
        crop_name: 'Rice',
        growth_stage: 'Vegetative',
        soil_type: 'Alluvial',
        soil_ph: 6.8,
        irrigation_method: 'Flood',
        observed_symptoms: 'Spindle-shaped, diamond-like lesions with gray-white centers and brown margins on leaf blades. Lesions coalesce causing tip desiccation.',
        image_url: 'https://images.unsplash.com/photo-1536704689295-c324a4e52fc0?auto=format&fit=crop&w=800&q=80',
        ai_diagnosis_json: {
          diagnosisSummary: 'Leaf Blast caused by fungus Pyricularia oryzae triggered by high nitrogen fertilizer application and prolonged dew periods.',
          confidenceScore: 0.92,
          severityLevel: 'Critical',
          identifiedCondition: 'Rice Leaf Blast (Pyricularia oryzae)',
          immediateActions: [
            'Immediately cease all top-dressing of synthetic nitrogenous fertilizers until lesions dry up.',
            'Maintain standing water level of 3-5 cm in paddy basins to reduce spore dispersion.',
            'Drain excess stagnant water if waterlogged for over 10 consecutive days.'
          ],
          treatmentPlan: {
            organicRemedies: [
              'Spray Pseudomonas fluorescens liquid culture @ 10 ml/L at morning hours.',
              'Apply fermented cow dung & urine slurry (Jeevamrutha) diluted 1:10 as a natural bio-stimulant.'
            ],
            chemicalTreatments: [
              'Tricyclazole 75% WP @ 0.6g/L immediately upon sighting acute diamond lesions.',
              'Isoprothiolane 40% EC @ 1.5 ml/L or Kasugamycin 3% SL @ 2.5 ml/L for systemic cure.'
            ]
          },
          preventiveMeasures: [
            'Seed dressing with Tricyclazole @ 2g/kg seed before nursery sowing.',
            'Use blast-resistant cultivars suitable for coastal delta zones.'
          ],
          fertilizerRecommendations: 'Withhold Nitrogen immediately. Apply soluble Silica (Potassium Silicate @ 2g/L foliar) and Muriate of Potash (MOP @ 30kg/ha) to toughen leaf epidermis and prevent appressoria penetration.'
        },
        created_at: new Date(Date.now() - 8 * 86400000)
      }
    ];
  }

  // Basic SQL interpreter for simple queries when in memory fallback mode
  async query(text, params = []) {
    const queryLower = text.toLowerCase().trim();

    // 1. SELECT user by email
    if (queryLower.includes('from users') && queryLower.includes('where email =')) {
      const email = params[0]?.toLowerCase();
      const user = this.users.find(u => u.email.toLowerCase() === email);
      return { rows: user ? [{ ...user }] : [], rowCount: user ? 1 : 0 };
    }

    // 2. SELECT user by id
    if (queryLower.includes('from users') && queryLower.includes('where id =')) {
      const id = params[0];
      const user = this.users.find(u => u.id === id);
      return { rows: user ? [{ ...user }] : [], rowCount: user ? 1 : 0 };
    }

    // 3. INSERT user
    if (queryLower.includes('insert into users')) {
      // params: [full_name, email, password_hash, role]
      const newUser = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'u-' + Date.now(),
        full_name: params[0],
        email: params[1],
        password_hash: params[2],
        role: params[3] || 'farmer',
        created_at: new Date(),
        updated_at: new Date()
      };
      this.users.push(newUser);
      return { rows: [{ ...newUser }], rowCount: 1 };
    }

    // 4. SELECT farms by user_id
    if (queryLower.includes('from farms') && queryLower.includes('where user_id =')) {
      const userId = params[0];
      const list = this.farms.filter(f => f.user_id === userId);
      return { rows: list.map(f => ({ ...f })), rowCount: list.length };
    }

    // 5. INSERT farm
    if (queryLower.includes('insert into farms')) {
      // params: [user_id, farm_name, location, total_area_acres]
      const newFarm = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'f-' + Date.now(),
        user_id: params[0],
        farm_name: params[1],
        location: params[2],
        total_area_acres: Number(params[3]) || 0,
        created_at: new Date()
      };
      this.farms.push(newFarm);
      return { rows: [{ ...newFarm }], rowCount: 1 };
    }

    // 6. SELECT advisories (list with filters)
    if (queryLower.includes('from advisories') && queryLower.includes('where a.user_id =') || queryLower.includes('where user_id =')) {
      const userId = params[0];
      let list = this.advisories.filter(a => a.user_id === userId);

      // Join with farm_name
      let results = list.map(a => {
        const farm = this.farms.find(f => f.id === a.farm_id);
        return {
          ...a,
          farm_name: farm ? farm.farm_name : null,
          farm_location: farm ? farm.location : null
        };
      });

      // Sort by created_at DESC
      results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      return { rows: results, rowCount: results.length };
    }

    // 7. SELECT single advisory by id and user_id
    if (queryLower.includes('from advisories') && queryLower.includes('where a.id =') || (queryLower.includes('where id =') && queryLower.includes('user_id ='))) {
      const advId = params[0];
      const userId = params[1];
      const advisory = this.advisories.find(a => a.id === advId && (!userId || a.user_id === userId));
      if (!advisory) return { rows: [], rowCount: 0 };

      const farm = this.farms.find(f => f.id === advisory.farm_id);
      return {
        rows: [{
          ...advisory,
          farm_name: farm ? farm.farm_name : null,
          farm_location: farm ? farm.location : null
        }],
        rowCount: 1
      };
    }

    // 8. INSERT advisory
    if (queryLower.includes('insert into advisories')) {
      // params: [user_id, farm_id, crop_name, growth_stage, soil_type, soil_ph, irrigation_method, observed_symptoms, image_url, ai_diagnosis_json]
      const newAdv = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'adv-' + Date.now(),
        user_id: params[0],
        farm_id: params[1] || null,
        crop_name: params[2],
        growth_stage: params[3],
        soil_type: params[4],
        soil_ph: Number(params[5]),
        irrigation_method: params[6],
        observed_symptoms: params[7],
        image_url: params[8],
        ai_diagnosis_json: typeof params[9] === 'string' ? JSON.parse(params[9]) : params[9],
        created_at: new Date()
      };
      this.advisories.unshift(newAdv);
      return { rows: [{ ...newAdv }], rowCount: 1 };
    }

    // 9. DELETE advisory
    if (queryLower.includes('delete from advisories') && queryLower.includes('where id =') && queryLower.includes('user_id =')) {
      const advId = params[0];
      const userId = params[1];
      const initialLength = this.advisories.length;
      this.advisories = this.advisories.filter(a => !(a.id === advId && a.user_id === userId));
      const deletedCount = initialLength - this.advisories.length;
      return { rows: [], rowCount: deletedCount };
    }

    // 10. Dashboard Stats
    if (queryLower.includes('count(*)') && queryLower.includes('from advisories')) {
      const userId = params[0];
      const userAdvisories = this.advisories.filter(a => a.user_id === userId);
      return {
        rows: [{
          total_scans: userAdvisories.length,
          critical_alerts: userAdvisories.filter(a => a.ai_diagnosis_json?.severityLevel === 'Critical' || a.ai_diagnosis_json?.severityLevel === 'High').length,
          farms_count: this.farms.filter(f => f.user_id === userId).length
        }],
        rowCount: 1
      };
    }

    // Fallback: return empty array
    return { rows: [], rowCount: 0 };
  }
}

// Database Connection & Mode Management
let pool = null;
let isPostgresConnected = false;
let connectionReady = Promise.resolve(false);
const memoryDb = new MemoryDatabase();

const databaseUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;

if (databaseUrl && databaseUrl.trim() !== '') {
  try {
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: {
        rejectUnauthorized: false
      },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000
    });

    pool.on('error', (err) => {
      console.error('⚠️ Unexpected error on idle PostgreSQL client:', err.message);
    });

    // Test connection
    connectionReady = pool.query('SELECT NOW()')
      .then(() => {
        isPostgresConnected = true;
        console.log('✅ Connected to Supabase Cloud PostgreSQL successfully.');
        return true;
      })
      .catch((err) => {
        console.warn(`⚠️ PostgreSQL connection attempt failed (${err.message}). Using resilient in-memory database store with seed data.`);
        isPostgresConnected = false;
        return false;
      });
  } catch (err) {
    console.warn(`⚠️ Error initializing PostgreSQL Pool: ${err.message}. Using resilient in-memory store.`);
  }
} else {
  console.log('ℹ️ No DATABASE_URL configured. Running with in-memory persistence and demo seed data.');
}

/**
 * Universal Query Execution
 * Ensures fallback to memoryDb when PostgreSQL is not configured or fails.
 */
export async function query(text, params = []) {
  await connectionReady;
  if (isPostgresConnected && pool) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.warn(`⚠️ PostgreSQL query error, falling back to memory store: ${err.message}`);
      return await memoryDb.query(text, params);
    }
  }
  return await memoryDb.query(text, params);
}

export function getDbStatus() {
  return {
    mode: isPostgresConnected ? 'postgresql' : 'in-memory-fallback',
    isPostgresConnected,
    databaseConfigured: Boolean(databaseUrl && databaseUrl.trim() !== '')
  };
}

export default {
  query,
  getDbStatus
};
