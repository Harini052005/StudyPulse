import { Router } from 'express';
import { subjectController } from '../controllers/subject.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { createSubjectSchema, updateSubjectSchema } from '../validators/subject.validator.js';

const router = Router();

// Apply authentication middleware to all subject routes
router.use(authenticate);

router.post('/', validate(createSubjectSchema), (req, res, next) => subjectController.createSubject(req, res, next));
router.get('/', (req, res, next) => subjectController.getAllSubjects(req, res, next));
router.get('/:id', (req, res, next) => subjectController.getSubjectById(req, res, next));
router.put('/:id', validate(updateSubjectSchema), (req, res, next) => subjectController.updateSubject(req, res, next));
router.delete('/:id', (req, res, next) => subjectController.deleteSubject(req, res, next));

export default router;
