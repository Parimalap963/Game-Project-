# AgriAssist AI: Intelligent Crop Advisory & Diagnostic Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/AI%20SDK-@google/genai%20(Gemini%202.5%20Flash)-8e24aa.svg)](https://aistudio.google.com/)
[![Database](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-3ecf8e.svg)](https://supabase.com/)

AgriAssist AI is a production-grade, multimodal SaaS web application engineered to bridge the agricultural extension information gap. Farmers, agronomists, and agricultural extension workers can upload crop leaf/soil imagery, input field telemetry (growth stage, soil classification, soil pH, irrigation method, and clinical symptoms), and instantly receive scientifically rigorous, actionable diagnostic dossiers, fertilizer recalibration schedules, and dual biological & chemical treatment plans powered by the Google Gemini SDK (`@google/genai` with `gemini-2.5-flash`).

---

## 🌟 Key Features

1. **Multimodal Assessment Studio:**
   - Drag-and-drop leaf specimen photo uploader with instant client preview and one-click field sample presets (Tomato Early Blight, Maize Armyworm, Rice Blast, Wheat Rust).
   - Dynamic soil pH gauge with visual acid/alkaline scale and agronomic lockout indicators.
   - Phenological growth stage mapping across Cereals, Pulses, Cash Crops, and Horticulture.
   - Quick-add symptom tags (concentric lesions, interveinal chlorosis, larval frass, powdery mildew).

2. **Google Gemini Multimodal Analysis Engine:**
   - Server-side integration with `@google/genai` using the `gemini-2.5-flash` model.
   - Rigid structured JSON output schema (`responseMimeType: "application/json"`).
   - Evaluates imagery, soil parameters, and symptoms simultaneously.
   - Automated offline botanical fallback engine ensures uninterrupted local development if API keys are not yet configured.

3. **Structured Advisory Report Dashboard:**
   - Pathological condition identification with calibrated confidence meter.
   - Dynamic severity categorization: `Low`, `Moderate`, `High`, `Critical`.
   - Priority 24–48 hour containment checklist.
   - Dual-tab treatment protocol:
     - 🌿 **Organic & Biological Remedies:** Biocontrols (Trichoderma, Bt kurstaki, Neem, Pseudomonas).
     - 🧪 **Chemical Active Ingredients:** Standardized dosages, active ingredients, and safety intervals.
   - Calibrated fertilizer guidance (NPK adjustments and soil pH remediation).

4. **Advisory History Archive & Filtering:**
   - Searchable by crop name, pathogen, or symptoms.
   - Filter by severity level and soil type.
   - Toggle between visual Grid Cards and detailed Table view.
   - CSV export for field records and reporting.

5. **Field Technician Print / PDF Export:**
   - Dedicated print stylesheet (`@media print`) formats advisory reports into clean, multi-page agricultural dossiers without UI navigation buttons or margins.

6. **Enterprise Security & Isolation:**
   - Passwords hashed using `bcrypt` (10 salt rounds).
   - Stateless 24-hour JSON Web Tokens (JWT).
   - Strict Row Level Security (RLS) data isolation by `user_id`.
   - Rate limiting via `express-rate-limit` on the AI diagnostic endpoint (max 10 scans / 15 mins per IP).
   - HTTP security headers with `helmet` and sanitization via `zod`.

---

## 🏗️ Architecture & Technology Stack

```
agri-assist-ai/
├── client/                     # Vite + React 18 + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/         # Navbar, ImageUploader, AdvisoryResultCard, etc.
│   │   ├── context/            # AuthContext (JWT, session persistence, demo logins)
│   │   ├── pages/              # Landing, Login, Register, Dashboard, NewAdvisory, Detail, History, Profile
│   │   └── services/           # Centralized API service
│   ├── vite.config.js          # Configured with proxy to http://localhost:5000
│   └── tailwind.config.js      # Custom agricultural color palette
├── server/                     # Node.js + Express backend
│   ├── config/
│   │   └── db.js               # Supabase PostgreSQL Pool (pg) with in-memory fallback
│   ├── controllers/            # Auth, Advisory, Farm business logic
│   ├── middleware/             # JWT auth & Zod request validation
│   ├── routes/                 # Express API route endpoints
│   ├── services/
│   │   └── geminiService.js    # @google/genai SDK (Gemini 2.5 Flash)
│   └── server.js               # Express app, Helmet, CORS, Rate Limiters
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # DDL tables, indexes, RLS policies, triggers, seed data
│   └── apply-migration.js      # Automated migration runner script
├── .env.example                # Environment variables template
└── package.json                # Root monorepo scripts
```

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v20/v22/v26)
- **npm** or **pnpm**

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` to configure your credentials:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Authentication
JWT_SECRET=your_super_secret_jwt_key_here

# Supabase Cloud PostgreSQL
DATABASE_URL=postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require

# Google Gemini API Key (Get from https://aistudio.google.com/)
GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note:** If `DATABASE_URL` or `GEMINI_API_KEY` are omitted during initial setup, the system automatically runs with resilient in-memory persistence and an expert botanical fallback engine so you can test the entire app immediately without any setup blockers!

---

### 3. Database Migration (Supabase Cloud PostgreSQL)

Run the migration script to apply the schema, Row Level Security (RLS) policies, and seed data:
```bash
npm run migrate
```

Alternatively, copy the contents of `supabase/migrations/001_initial_schema.sql` directly into your **Supabase Dashboard -> SQL Editor** and click **Run**.

---

### 4. Running the Application

You can run both the server and client concurrently or individually:

#### Start Backend Server:
```bash
cd server
npm run dev
# Running on http://localhost:5000
```

#### Start Frontend Client (in a separate terminal):
```bash
cd client
npm run dev
# Running on http://localhost:5173
```

Now open **http://localhost:5173** in your browser.

---

## 🔑 Pre-Seeded Demo Accounts

You can click the 1-click demo login buttons on the `/login` page or use the credentials below:

| Role | Email | Password |
|---|---|---|
| **Farmer** | `farmer@agriassist.ai` | `Password123!` |
| **Agronomist** | `agronomist@agriassist.ai` | `Password123!` |

---

## 📡 API Endpoints Reference

### Authentication
- `POST /api/auth/register` — Register a new farmer or agronomist account.
- `POST /api/auth/login` — Authenticate user and issue 24h JWT.
- `GET /api/user/profile` — Fetch current user profile and holdings summary.

### Farms & Plots
- `GET /api/farms` — List farms owned by the authenticated user.
- `POST /api/farms` — Register a new farm (Name, Location, Total Acres).

### Crop Advisory & AI Diagnostics
- `POST /api/advisory/analyze` — Submit crop telemetry & leaf image to Gemini 2.5 Flash (Rate-limited: 10 requests / 15 mins).
- `GET /api/advisories` — Paginated history with search & filter query params (`page`, `limit`, `search`, `severity`, `soilType`).
- `GET /api/advisories/:id` — Retrieve detailed advisory report.
- `DELETE /api/advisories/:id` — Delete an advisory report.
- `GET /api/advisories/stats/summary` — Aggregate scan metrics and top diagnosed crops.

### System Diagnostics
- `GET /api/health` — Returns status of PostgreSQL connection and Gemini SDK mode.

---

## 🔬 Gemini JSON Output Schema

```json
{
  "diagnosisSummary": "Classic presentation of Early Blight caused by fungal pathogen Alternaria solani...",
  "confidenceScore": 0.94,
  "severityLevel": "Moderate",
  "identifiedCondition": "Early Blight (Alternaria solani)",
  "immediateActions": [
    "Prune and discard infected lower canopy leaves immediately; do not compost them.",
    "Avoid overhead irrigation to keep foliage completely dry during nighttime."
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
    "Practice a minimum 3-year crop rotation avoiding Solanaceae family."
  ],
  "fertilizerRecommendations": "Soil pH 6.4 is within the optimal range. Balance high-nitrogen feeding with boosted Potassium (0-0-50 Potassium Sulfate @ 5g/plant)..."
}
```

---

## 🛡️ Security Best Practices Implemented

- **Server-Side AI SDK Initialization:** `GEMINI_API_KEY` is never exposed to the frontend browser bundle.
- **Strict User Data Isolation:** Every database operation guarantees records match `user_id` extracted from the validated JWT token.
- **Row Level Security (RLS):** Supabase RLS policies enforce that users can only select and mutate their own records.
- **Rate Limiting:** Protects backend against DoS and API quota exhaustion using `express-rate-limit`.
- **Payload Limits:** Strict 25MB JSON body parsing allows high-resolution crop photos without server crashes.
- **Sanitized Headers:** `helmet` disables `x-powered-by` and configures cross-origin resource policies.

---

## 📄 License
This project is licensed under the MIT License.

