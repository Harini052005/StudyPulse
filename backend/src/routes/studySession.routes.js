import { Router } from 'express';
import { studySessionController } from '../controllers/studySession.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import {
  createStudySessionSchema,
  updateStudySessionSchema,
  queryStudySessionsSchema
} from '../validators/studySession.validator.js';

const router = Router();

// Apply authentication middleware to all study session routes
router.use(authenticate);

router.post('/', validate(createStudySessionSchema), (req, res, next) => studySessionController.createStudySession(req, res, next));
router.get('/', validate(queryStudySessionsSchema, 'query'), (req, res, next) => studySessionController.getStudySessions(req, res, next));
router.get('/:id', (req, res, next) => studySessionController.getStudySessionById(req, res, next));
router.put('/:id', validate(updateStudySessionSchema), (req, res, next) => studySessionController.updateStudySession(req, res, next));
router.delete('/:id', (req, res, next) => studySessionController.deleteStudySession(req, res, next));

export default router;
