import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  analyzeAndCreateAdvisory,
  getAdvisories,
  getAdvisoryById,
  deleteAdvisory,
  getDashboardStats
} from '../controllers/advisoryController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validate, advisorySubmissionSchema } from '../middleware/validateMiddleware.js';

const router = express.Router();

// Strict Rate Limiting for Gemini AI Analysis endpoint: max 10 requests per 15 min per IP
const aiScanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI diagnostic scan rate limit exceeded. Maximum 10 scans per 15 minutes. Please wait before analyzing again.'
  }
});

// All advisory routes require authenticated user session
router.use(authenticateToken);

// AI Diagnosis & Submission
router.post('/analyze', aiScanLimiter, validate(advisorySubmissionSchema), analyzeAndCreateAdvisory);

// Summary Stats
router.get('/stats/summary', getDashboardStats);

// List Advisories with Filters and Pagination
router.get('/', getAdvisories);

// Single Advisory Details
router.get('/:id', getAdvisoryById);

// Delete Advisory
router.delete('/:id', deleteAdvisory);

export default router;

