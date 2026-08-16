import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Apply authentication middleware to all analytics routes
router.use(authenticate);

router.get('/dashboard', (req, res, next) => analyticsController.getDashboardAnalytics(req, res, next));
router.get('/weekly', (req, res, next) => analyticsController.getWeeklyAnalytics(req, res, next));
router.get('/subjects', (req, res, next) => analyticsController.getSubjectAnalytics(req, res, next));
router.get('/topics', (req, res, next) => analyticsController.getTopicAnalytics(req, res, next));

export default router;
