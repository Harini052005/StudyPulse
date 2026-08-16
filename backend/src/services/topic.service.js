import { Topic, Subject } from '../models/index.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';

class TopicService {
  /**
   * Create a topic under a user-owned subject
   */
  async createTopic(userId, { subjectId, name, description }) {
    const subject = await Subject.findOne({
      where: { id: subjectId, userId }
    });

    if (!subject) {
      throw new NotFoundError('Subject not found or does not belong to user');
    }

    const topic = await Topic.create({
      subjectId,
      name,
      description: description || null
    });

    return topic;
  }

  /**
   * Get topics belonging to user's subjects, with optional subjectId filter
   */
  async getAllTopics(userId, subjectIdFilter = null) {
    const userSubjects = await Subject.findAll({
      where: { userId },
      attributes: ['id']
    });

    const userSubjectIds = userSubjects.map((s) => s.id);

    if (userSubjectIds.length === 0) {
      return [];
    }

    let targetSubjectIds = userSubjectIds;

    if (subjectIdFilter) {
      const parsedSubjectId = parseInt(subjectIdFilter, 10);
      if (!userSubjectIds.includes(parsedSubjectId)) {
        throw new ForbiddenError('Access denied for the specified subject');
      }
      targetSubjectIds = [parsedSubjectId];
    }

    const topics = await Topic.findAll({
      where: {
        subjectId: targetSubjectIds
      },
      include: [
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return topics;
  }

  /**
   * Get a single topic by ID with tenant isolation verification
   */
  async getTopicById(userId, topicId) {
    const topic = await Topic.findOne({
      where: { id: topicId },
      include: [
        {
          model: Subject,
          as: 'subject',
          where: { userId },
          attributes: ['id', 'name']
        }
      ]
    });

    if (!topic) {
      throw new NotFoundError('Topic not found');
    }

    return topic;
  }

  /**
   * Update a topic with ownership verification
   */
  async updateTopic(userId, topicId, updateData) {
    const topic = await this.getTopicById(userId, topicId);
    await topic.update(updateData);
    return topic;
  }

  /**
   * Delete a topic with ownership verification
   */
  async deleteTopic(userId, topicId) {
    const topic = await this.getTopicById(userId, topicId);
    await topic.destroy();
    return { message: 'Topic deleted successfully' };
  }
}

export const topicService = new TopicService();
