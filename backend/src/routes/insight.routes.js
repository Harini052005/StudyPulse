import { Router } from 'express';
import { insightController } from '../controllers/insight.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => insightController.getInsights(req, res, next));

export default router;
