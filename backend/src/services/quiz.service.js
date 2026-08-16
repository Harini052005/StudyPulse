import { Op } from 'sequelize';
import { QuizResult, Subject, Topic } from '../models/index.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

class QuizService {
  /**
   * Log quiz result with server-side percentage computation and user ownership checks
   */
  async createQuizResult(userId, { subjectId, topicId, score, totalMarks, quizDate }) {
    // 1. Validate subject ownership
    const subject = await Subject.findOne({
      where: { id: subjectId, userId }
    });
    if (!subject) {
      throw new NotFoundError('Subject not found or does not belong to user');
    }

    // 2. Validate topic ownership under subject
    const topic = await Topic.findOne({
      where: { id: topicId, subjectId }
    });
    if (!topic) {
      throw new BadRequestError('Topic not found under the specified subject');
    }

    // 3. Business rule constraint validation
    if (score > totalMarks) {
      throw new BadRequestError('Score cannot exceed total marks');
    }

    // 4. Calculate score percentage backend-side (Never trust frontend percentage)
    const percentage = parseFloat(((score / totalMarks) * 100).toFixed(2));

    // 5. Create record
    const quiz = await QuizResult.create({
      userId,
      subjectId,
      topicId,
      score,
      totalMarks,
      percentage,
      quizDate
    });

    return await this.getQuizResultById(userId, quiz.id);
  }

  /**
   * Get quiz results with filtering and pagination
   */
  async getQuizResults(userId, { subjectId, topicId, startDate, endDate, page = 1, limit = 10 }) {
    const where = { userId };

    if (subjectId) {
      where.subjectId = parseInt(subjectId, 10);
    }

    if (topicId) {
      where.topicId = parseInt(topicId, 10);
    }

    if (startDate || endDate) {
      where.quizDate = {};
      if (startDate) {
        where.quizDate[Op.gte] = startDate;
      }
      if (endDate) {
        where.quizDate[Op.lte] = endDate;
      }
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await QuizResult.findAndCountAll({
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
        ['quizDate', 'DESC'],
        ['id', 'DESC']
      ],
      limit: limitNum,
      offset
    });

    return {
      quizzes: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limitNum),
        currentPage: pageNum,
        limit: limitNum
      }
    };
  }

  /**
   * Get single quiz result by ID ensuring ownership
   */
  async getQuizResultById(userId, quizId) {
    const quiz = await QuizResult.findOne({
      where: { id: quizId, userId },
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

    if (!quiz) {
      throw new NotFoundError('Quiz result not found');
    }

    return quiz;
  }

  /**
   * Update quiz result with recalculation of percentage
   */
  async updateQuizResult(userId, quizId, updateData) {
    const quiz = await this.getQuizResultById(userId, quizId);

    const targetSubjectId = updateData.subjectId || quiz.subjectId;
    const targetTopicId = updateData.topicId || quiz.topicId;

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

    const newScore = updateData.score !== undefined ? updateData.score : quiz.score;
    const newTotalMarks = updateData.totalMarks !== undefined ? updateData.totalMarks : quiz.totalMarks;

    if (newScore > newTotalMarks) {
      throw new BadRequestError('Score cannot exceed total marks');
    }

    // Re-calculate percentage on backend
    const percentage = parseFloat(((newScore / newTotalMarks) * 100).toFixed(2));

    await quiz.update({
      ...updateData,
      percentage
    });

    return await this.getQuizResultById(userId, quiz.id);
  }

  /**
   * Delete quiz result
   */
  async deleteQuizResult(userId, quizId) {
    const quiz = await this.getQuizResultById(userId, quizId);
    await quiz.destroy();
    return { message: 'Quiz result deleted successfully' };
  }
}

export const quizService = new QuizService();
