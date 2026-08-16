import { Op } from 'sequelize';
import { StudySession, Subject, Topic } from '../models/index.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

class StudySessionService {
  /**
   * Log a new study session with subject/topic ownership validation
   */
  async createStudySession(userId, { subjectId, topicId, durationMinutes, focusRating, notes, sessionDate }) {
    // 1. Verify subject ownership
    const subject = await Subject.findOne({
      where: { id: subjectId, userId }
    });
    if (!subject) {
      throw new NotFoundError('Subject not found or does not belong to user');
    }

    // 2. Verify topic belongs to subject
    const topic = await Topic.findOne({
      where: { id: topicId, subjectId }
    });
    if (!topic) {
      throw new BadRequestError('Topic not found under the specified subject');
    }

    // 3. Create session
    const session = await StudySession.create({
      userId,
      subjectId,
      topicId,
      durationMinutes,
      focusRating,
      notes: notes || null,
      sessionDate
    });

    return await this.getStudySessionById(userId, session.id);
  }

  /**
   * Get study sessions with filtering and pagination
   */
  async getStudySessions(userId, { subjectId, topicId, startDate, endDate, page = 1, limit = 10 }) {
    const where = { userId };

    if (subjectId) {
      where.subjectId = parseInt(subjectId, 10);
    }

    if (topicId) {
      where.topicId = parseInt(topicId, 10);
    }

    if (startDate || endDate) {
      where.sessionDate = {};
      if (startDate) {
        where.sessionDate[Op.gte] = startDate;
      }
      if (endDate) {
        where.sessionDate[Op.lte] = endDate;
      }
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await StudySession.findAndCountAll({
      where,
      include: [
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name']
        },
        {
          model: Topic,
          as: 'topic',
          attributes: ['id', 'name']
        }
      ],
      order: [
        ['sessionDate', 'DESC'],
        ['id', 'DESC']
      ],
      limit: limitNum,
      offset
    });

    return {
      sessions: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limitNum),
        currentPage: pageNum,
        limit: limitNum
      }
    };
  }

  /**
   * Get a single study session by ID ensuring ownership
   */
  async getStudySessionById(userId, sessionId) {
    const session = await StudySession.findOne({
      where: { id: sessionId, userId },
      include: [
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name']
        },
        {
          model: Topic,
          as: 'topic',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!session) {
      throw new NotFoundError('Study session not found');
    }

    return session;
  }

  /**
   * Update a study session with validation
   */
  async updateStudySession(userId, sessionId, updateData) {
    const session = await this.getStudySessionById(userId, sessionId);

    const targetSubjectId = updateData.subjectId || session.subjectId;
    const targetTopicId = updateData.topicId || session.topicId;

    if (updateData.subjectId || updateData.topicId) {
      const subject = await Subject.findOne({
        where: { id: targetSubjectId, userId }
      });
      if (!subject) {
        throw new NotFoundError('Subject not found or does not belong to user');
      }

      const topic = await Topic.findOne({
        where: { id: targetTopicId, subjectId: targetSubjectId }
      });
      if (!topic) {
        throw new BadRequestError('Topic not found under the specified subject');
      }
    }

    await session.update(updateData);
    return await this.getStudySessionById(userId, session.id);
  }

  /**
   * Delete a study session
   */
  async deleteStudySession(userId, sessionId) {
    const session = await this.getStudySessionById(userId, sessionId);
    await session.destroy();
    return { message: 'Study session deleted successfully' };
  }
}

export const studySessionService = new StudySessionService();
