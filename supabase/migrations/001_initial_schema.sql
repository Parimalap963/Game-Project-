-- ====================================================================
-- AgriAssist AI: Intelligent Crop Advisory & Diagnostic Platform
-- Migration: 001_initial_schema.sql
-- Description: Core tables, indexes, Row Level Security (RLS) policies,
--              and realistic initial seed data for Supabase Cloud PostgreSQL.
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'farmer', -- 'farmer' or 'agronomist'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Farms Table
CREATE TABLE IF NOT EXISTS farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    farm_name VARCHAR(150) NOT NULL,
    location VARCHAR(255) NOT NULL,
    total_area_acres NUMERIC(10, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Advisories Table
CREATE TABLE IF NOT EXISTS advisories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
    crop_name VARCHAR(100) NOT NULL,
    growth_stage VARCHAR(50) NOT NULL,
    soil_type VARCHAR(50) NOT NULL,
    soil_ph NUMERIC(4, 2),
    irrigation_method VARCHAR(50),
    observed_symptoms TEXT,
    image_url TEXT,
    ai_diagnosis_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_farms_user_id ON farms(user_id);
CREATE INDEX IF NOT EXISTS idx_advisories_user_id ON advisories(user_id);
CREATE INDEX IF NOT EXISTS idx_advisories_farm_id ON advisories(farm_id);
CREATE INDEX IF NOT EXISTS idx_advisories_created_at ON advisories(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_advisories_crop_name ON advisories(crop_name);

-- 6. Trigger for updated_at on users
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_users_updated_at ON users;
CREATE TRIGGER trigger_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ====================================================================
-- 7. Row Level Security (RLS) Setup
-- ====================================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE advisories ENABLE ROW LEVEL SECURITY;

-- Allow service_role key full bypass for backend API server
DROP POLICY IF EXISTS "Service role bypass users" ON users;
CREATE POLICY "Service role bypass users" ON users
    FOR ALL
    USING (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role')
    WITH CHECK (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role');

DROP POLICY IF EXISTS "Service role bypass farms" ON farms;
CREATE POLICY "Service role bypass farms" ON farms
    FOR ALL
    USING (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role')
    WITH CHECK (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role');

DROP POLICY IF EXISTS "Service role bypass advisories" ON advisories;
CREATE POLICY "Service role bypass advisories" ON advisories
    FOR ALL
    USING (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role')
    WITH CHECK (auth.role() = 'service_role' OR current_user = 'postgres' OR current_setting('request.jwt.claim.role', true) = 'service_role');

-- Direct authenticated user access policies (when using Supabase Client JWT)
DROP POLICY IF EXISTS "Users can read own profile" ON users;
CREATE POLICY "Users can read own profile" ON users
    FOR SELECT
    USING (id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own farms" ON farms;
CREATE POLICY "Users can manage own farms" ON farms
    FOR ALL
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own advisories" ON advisories;
CREATE POLICY "Users can manage own advisories" ON advisories
    FOR ALL
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Also grant public select/insert/update/delete permissions to anon and authenticated roles
GRANT ALL ON TABLE users TO authenticated, anon, service_role;
GRANT ALL ON TABLE farms TO authenticated, anon, service_role;
GRANT ALL ON TABLE advisories TO authenticated, anon, service_role;

-- ====================================================================
-- 8. Seed Data (Demo Farmer & Agronomist with Realistic Diagnostics)
-- Note: Default password is 'Password123!'
-- Hash generated via bcrypt (salt rounds = 10):
-- $2a$10$wE7/tK0m5Nq1b1iR0AeVr.bH.aMv3W6FshbQ/n2VpP9N4P14GfPmi
-- ====================================================================

-- Fixed UUIDs for predictable reference
DO $$
DECLARE
    farmer_id UUID := 'a1111111-1111-1111-1111-111111111111';
    agronomist_id UUID := 'b2222222-2222-2222-2222-222222222222';
    farm1_id UUID := 'c3333333-3333-3333-3333-333333333333';
    farm2_id UUID := 'd4444444-4444-4444-4444-444444444444';
    hash_val VARCHAR(255) := '$2a$10$LYdqbOOqRVuxv8YPHybPKOCmlYeR7.5BZP2HjuBAkN1jmcFB7d75C';
BEGIN
    -- Insert Demo Farmer
    INSERT INTO users (id, full_name, email, password_hash, role)
    VALUES (
        farmer_id,
        'Rajesh Patel',
        'farmer@agriassist.ai',
        hash_val,
        'farmer'
    ) ON CONFLICT (email) DO NOTHING;

    -- Insert Demo Agronomist
    INSERT INTO users (id, full_name, email, password_hash, role)
    VALUES (
        agronomist_id,
        'Dr. Elena Vance',
        'agronomist@agriassist.ai',
        hash_val,
        'agronomist'
    ) ON CONFLICT (email) DO NOTHING;

    -- Insert Farms
    INSERT INTO farms (id, user_id, farm_name, location, total_area_acres)
    VALUES
    (
        farm1_id,
        farmer_id,
        'Greenfield Organic Acreage',
        'Nashik Valley, Maharashtra, India',
        18.50
    ),
    (
        farm2_id,
        farmer_id,
        'Sunrise Riverbank Plots',
        'Krishna Delta, Andhra Pradesh, India',
        12.00
    ) ON CONFLICT (id) DO NOTHING;

    -- Advisory 1: Early Blight in Tomato
    INSERT INTO advisories (
        id,
        user_id,
        farm_id,
        crop_name,
        growth_stage,
        soil_type,
        soil_ph,
        irrigation_method,
        observed_symptoms,
        image_url,
        ai_diagnosis_json,
        created_at
    ) VALUES (
        'e5555555-5555-5555-5555-555555555555',
        farmer_id,
        farm1_id,
        'Tomato',
        'Flowering',
        'Red',
        6.4,
        'Drip',
        'Concentric dark brown circular spots appearing on lower mature leaves with yellow chlorotic halos. Slight stem canker visible near soil line.',
        'https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=800&q=80',
        '{
            "diagnosisSummary": "Classic presentation of Early Blight caused by fungal pathogen Alternaria solani, exacerbated by warm, humid microclimate.",
            "confidenceScore": 0.94,
            "severityLevel": "Moderate",
            "identifiedCondition": "Early Blight (Alternaria solani)",
            "immediateActions": [
                "Prune and discard infected lower canopy leaves immediately; do not compost them.",
                "Avoid overhead irrigation to keep foliage completely dry during nighttime.",
                "Ensure drip emitters are placed at least 15cm away from plant stems."
            ],
            "treatmentPlan": {
                "organicRemedies": [
                    "Foliar spray with Bacillus subtilis bio-fungicide (5 ml/L) at 7-day intervals.",
                    "Cold-pressed neem seed oil formulation (3%) with emulsifier to coat leaf surfaces."
                ],
                "chemicalTreatments": [
                    "Mancozeb 75% WP @ 2.5g/L preventive spray or Chlorothalonil 75% WP @ 2g/L.",
                    "For progressive lesion spread: Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1 ml/L."
                ]
            },
            "preventiveMeasures": [
                "Install plastic or organic straw mulch to prevent soil-splash inoculum onto lower foliage.",
                "Practice a minimum 3-year crop rotation avoiding Solanaceae family (potato, eggplant, pepper).",
                "Maintain optimal plant spacing (60cm x 45cm) for maximum airflow."
            ],
            "fertilizerRecommendations": "Soil pH 6.4 is within the optimal range. Balance high-nitrogen feeding with boosted Potassium (0-0-50 Potassium Sulfate @ 5g/plant) and Calcium Nitrate to reinforce plant cell walls against fungal penetration."
        }'::jsonb,
        CURRENT_TIMESTAMP - INTERVAL '2 days'
    ) ON CONFLICT (id) DO NOTHING;

    -- Advisory 2: Fall Armyworm in Maize
    INSERT INTO advisories (
        id,
        user_id,
        farm_id,
        crop_name,
        growth_stage,
        soil_type,
        soil_ph,
        irrigation_method,
        observed_symptoms,
        image_url,
        ai_diagnosis_json,
        created_at
    ) VALUES (
        'f6666666-6666-6666-6666-666666666666',
        farmer_id,
        farm2_id,
        'Maize',
        'Vegetative',
        'Black',
        7.2,
        'Rainfed',
        'Irregular skeletonized leaf whorls with heavy granular frass sawdust-like deposits. Young larvae observed burrowing deep within whorl.',
        'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
        '{
            "diagnosisSummary": "Infestation of Fall Armyworm (Spodoptera frugiperda) at V4-V6 vegetative whorl stage with high risk to growing point.",
            "confidenceScore": 0.96,
            "severityLevel": "High",
            "identifiedCondition": "Fall Armyworm (Spodoptera frugiperda)",
            "immediateActions": [
                "Hand-pick egg masses and visible early larvae during early morning inspections.",
                "Apply dry soil/sand mixed with wood ash (5:1 ratio) directly into the whorl of affected plants to dehydrate caterpillars.",
                "Deploy pheromone lures at 5 traps per hectare for population surveillance."
            ],
            "treatmentPlan": {
                "organicRemedies": [
                    "Whorl application of Bacillus thuringiensis (Bt) kurstaki formulation @ 2g/L.",
                    "Spray Metarhizium rileyi or Beauveria bassiana entomopathogenic fungi (1x10^8 spores/g) during overcast weather."
                ],
                "chemicalTreatments": [
                    "Emamectin Benzoate 5% SG @ 0.4g/L directed accurately into the central whorl.",
                    "Chlorantraniliprole 18.5% SC @ 0.3 ml/L for residual 14-day ovicidal and larvicidal protection."
                ]
            },
            "preventiveMeasures": [
                "Intercrop maize with Desmodium (push-pull strategy) or cowpeas to repel adult moths.",
                "Destroy stubble and perform deep summer ploughing to expose pupae to predatory birds."
            ],
            "fertilizerRecommendations": "Apply split dose of Urea (45kg/ha) combined with Micronutrient Zinc Sulfate (25kg/ha basal) to accelerate vegetative canopy recovery."
        }'::jsonb,
        CURRENT_TIMESTAMP - INTERVAL '5 days'
    ) ON CONFLICT (id) DO NOTHING;

    -- Advisory 3: Rice Blast in Paddy
    INSERT INTO advisories (
        id,
        user_id,
        farm_id,
        crop_name,
        growth_stage,
        soil_type,
        soil_ph,
        irrigation_method,
        observed_symptoms,
        image_url,
        ai_diagnosis_json,
        created_at
    ) VALUES (
        '97777777-7777-7777-7777-777777777777',
        farmer_id,
        farm1_id,
        'Rice',
        'Vegetative',
        'Alluvial',
        6.8,
        'Flood',
        'Spindle-shaped, diamond-like lesions with gray-white centers and brown margins on leaf blades. Lesions coalesce causing tip desiccation.',
        'https://images.unsplash.com/photo-1536704689295-c324a4e52fc0?auto=format&fit=crop&w=800&q=80',
        '{
            "diagnosisSummary": "Leaf Blast caused by fungus Pyricularia oryzae triggered by high nitrogen fertilizer application and prolonged dew periods.",
            "confidenceScore": 0.92,
            "severityLevel": "Critical",
            "identifiedCondition": "Rice Leaf Blast (Pyricularia oryzae)",
            "immediateActions": [
                "Immediately cease all top-dressing of synthetic nitrogenous fertilizers until lesions dry up.",
                "Maintain standing water level of 3-5 cm in paddy basins to reduce spore dispersion.",
                "Drain excess stagnant water if waterlogged for over 10 consecutive days."
            ],
            "treatmentPlan": {
                "organicRemedies": [
                    "Spray Pseudomonas fluorescens liquid culture @ 10 ml/L at morning hours.",
                    "Apply fermented cow dung & urine slurry (Jeevamrutha) diluted 1:10 as a natural bio-stimulant."
                ],
                "chemicalTreatments": [
                    "Tricyclazole 75% WP @ 0.6g/L immediately upon sighting acute diamond lesions.",
                    "Isoprothiolane 40% EC @ 1.5 ml/L or Kasugamycin 3% SL @ 2.5 ml/L for systemic cure."
                ]
            },
            "preventiveMeasures": [
                "Seed dressing with Tricyclazole @ 2g/kg seed before nursery sowing.",
                "Use blast-resistant cultivars suitable for coastal delta zones."
            ],
            "fertilizerRecommendations": "Withhold Nitrogen immediately. Apply soluble Silica (Potassium Silicate @ 2g/L foliar) and Muriate of Potash (MOP @ 30kg/ha) to toughen leaf epidermis and prevent appressoria penetration."
        }'::jsonb,
        CURRENT_TIMESTAMP - INTERVAL '8 days'
    ) ON CONFLICT (id) DO NOTHING;

END $$;
