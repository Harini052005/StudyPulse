import { Router } from 'express';
import { topicController } from '../controllers/topic.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { createTopicSchema, updateTopicSchema, getTopicsQuerySchema } from '../validators/topic.validator.js';

const router = Router();

// Apply authentication middleware to all topic routes
router.use(authenticate);

router.post('/', validate(createTopicSchema), (req, res, next) => topicController.createTopic(req, res, next));
router.get('/', validate(getTopicsQuerySchema, 'query'), (req, res, next) => topicController.getAllTopics(req, res, next));
router.get('/:id', (req, res, next) => topicController.getTopicById(req, res, next));
router.put('/:id', validate(updateTopicSchema), (req, res, next) => topicController.updateTopic(req, res, next));
router.delete('/:id', (req, res, next) => topicController.deleteTopic(req, res, next));

export default router;
