import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import farmRoutes from './routes/farmRoutes.js';
import advisoryRoutes from './routes/advisoryRoutes.js';
import { getDbStatus } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://niat-f9f18.web.app',
  'https://niat-f9f18.firebaseapp.com',
  process.env.CLIENT_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests or any allowed local origin
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parsers with generous size limit for high-res leaf images
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Health Check & Diagnostic Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  const hasGeminiKey = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY.trim() !== '' &&
    process.env.GEMINI_API_KEY !== 'your_google_gemini_api_key_here'
  );

  return res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'AgriAssist AI Crop Advisory Backend',
    database: dbStatus,
    geminiSdk: {
      model: 'gemini-2.5-flash',
      isConfigured: hasGeminiKey,
      mode: hasGeminiKey ? 'live-api' : 'botanical-expert-fallback'
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/advisories', advisoryRoutes);
app.use('/api/advisory', advisoryRoutes); // Supports /api/advisory/analyze

// 404 Handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' not found.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected internal error occurred on the server.'
  });
});

// Start Server locally (Vercel serverless invokes exported app directly)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log('===========================================================');
    console.log(`🌾 AgriAssist AI Platform Backend running on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🤖 AI Engine: Google Gemini 2.5 Flash via @google/genai`);
    console.log('===========================================================');
  });
}

export default app;
