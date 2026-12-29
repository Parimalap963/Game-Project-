import express from 'express';
import { getFarms, createFarm } from '../controllers/farmController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validate, farmSchema } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getFarms);
router.post('/', validate(farmSchema), createFarm);

export default router;

