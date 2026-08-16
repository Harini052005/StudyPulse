import { topicService } from '../services/topic.service.js';
import { sendSuccess } from '../utils/response.js';

class TopicController {
  async createTopic(req, res, next) {
    try {
      const topic = await topicService.createTopic(req.user.id, req.body);
      return sendSuccess(res, topic, 'Topic created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAllTopics(req, res, next) {
    try {
      const topics = await topicService.getAllTopics(req.user.id, req.query.subjectId);
      return sendSuccess(res, topics, 'Topics retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getTopicById(req, res, next) {
    try {
      const topic = await topicService.getTopicById(req.user.id, req.params.id);
      return sendSuccess(res, topic, 'Topic details retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async updateTopic(req, res, next) {
    try {
      const topic = await topicService.updateTopic(req.user.id, req.params.id, req.body);
      return sendSuccess(res, topic, 'Topic updated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async deleteTopic(req, res, next) {
    try {
      const result = await topicService.deleteTopic(req.user.id, req.params.id);
      return sendSuccess(res, result, 'Topic deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const topicController = new TopicController();
