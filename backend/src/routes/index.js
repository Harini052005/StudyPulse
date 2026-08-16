import { Router } from 'express';
import authRoutes from './auth.routes.js';
import subjectRoutes from './subject.routes.js';
import topicRoutes from './topic.routes.js';
import studySessionRoutes from './studySession.routes.js';
import quizRoutes from './quiz.routes.js';
import analyticsRoutes from './analytics.routes.js';
import recommendationRoutes from './recommendation.routes.js';
import insightRoutes from './insight.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  return sendSuccess(res, { status: 'UP', timestamp: new Date().toISOString() }, 'StudyPulse API operational');
});

// Module routes
router.use('/auth', authRoutes);
router.use('/subjects', subjectRoutes);
router.use('/topics', topicRoutes);
router.use('/study-sessions', studySessionRoutes);
router.use('/quizzes', quizRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/insights', insightRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
