import { Subject, Topic } from '../models/index.js';
import { NotFoundError } from '../utils/errors.js';

class SubjectService {
  /**
   * Create a new subject for the authenticated user
   */
  async createSubject(userId, { name, description }) {
    const subject = await Subject.create({
      userId,
      name,
      description: description || null
    });
    return subject;
  }

  /**
   * Get all subjects belonging to the authenticated user
   */
  async getAllSubjects(userId) {
    const subjects = await Subject.findAll({
      where: { userId },
      include: [
        {
          model: Topic,
          as: 'topics',
          attributes: ['id', 'name', 'description', 'createdAt']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    return subjects;
  }

  /**
   * Get a single subject by ID ensuring ownership
   */
  async getSubjectById(userId, subjectId) {
    const subject = await Subject.findOne({
      where: { id: subjectId, userId },
      include: [
        {
          model: Topic,
          as: 'topics',
          attributes: ['id', 'name', 'description', 'createdAt']
        }
      ]
    });

    if (!subject) {
      throw new NotFoundError('Subject not found');
    }

    return subject;
  }

  /**
   * Update a subject ensuring ownership
   */
  async updateSubject(userId, subjectId, updateData) {
    const subject = await Subject.findOne({
      where: { id: subjectId, userId }
    });

    if (!subject) {
      throw new NotFoundError('Subject not found');
    }

    await subject.update(updateData);
    return subject;
  }

  /**
   * Delete a subject ensuring ownership
   */
  async deleteSubject(userId, subjectId) {
    const subject = await Subject.findOne({
      where: { id: subjectId, userId }
    });

    if (!subject) {
      throw new NotFoundError('Subject not found');
    }

    await subject.destroy();
    return { message: 'Subject and associated topics deleted successfully' };
  }
}

export const subjectService = new SubjectService();
