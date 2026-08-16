import { Router } from 'express';
import { quizController } from '../controllers/quiz.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import {
  createQuizSchema,
  updateQuizSchema,
  queryQuizSchema
} from '../validators/quiz.validator.js';

const router = Router();

// Apply authentication middleware to all quiz routes
router.use(authenticate);

router.post('/', validate(createQuizSchema), (req, res, next) => quizController.createQuizResult(req, res, next));
router.get('/', validate(queryQuizSchema, 'query'), (req, res, next) => quizController.getQuizResults(req, res, next));
router.get('/:id', (req, res, next) => quizController.getQuizResultById(req, res, next));
router.put('/:id', validate(updateQuizSchema), (req, res, next) => quizController.updateQuizResult(req, res, next));
router.delete('/:id', (req, res, next) => quizController.deleteQuizResult(req, res, next));

export default router;
