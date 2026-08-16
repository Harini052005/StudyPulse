import { subjectService } from '../services/subject.service.js';
import { sendSuccess } from '../utils/response.js';

class SubjectController {
  async createSubject(req, res, next) {
    try {
      const subject = await subjectService.createSubject(req.user.id, req.body);
      return sendSuccess(res, subject, 'Subject created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAllSubjects(req, res, next) {
    try {
      const subjects = await subjectService.getAllSubjects(req.user.id);
      return sendSuccess(res, subjects, 'Subjects retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getSubjectById(req, res, next) {
    try {
      const subject = await subjectService.getSubjectById(req.user.id, req.params.id);
      return sendSuccess(res, subject, 'Subject details retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async updateSubject(req, res, next) {
    try {
      const subject = await subjectService.updateSubject(req.user.id, req.params.id, req.body);
      return sendSuccess(res, subject, 'Subject updated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async deleteSubject(req, res, next) {
    try {
      const result = await subjectService.deleteSubject(req.user.id, req.params.id);
      return sendSuccess(res, result, 'Subject deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const subjectController = new SubjectController();
