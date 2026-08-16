import { studySessionService } from '../services/studySession.service.js';
import { sendSuccess } from '../utils/response.js';

class StudySessionController {
  async createStudySession(req, res, next) {
    try {
      const session = await studySessionService.createStudySession(req.user.id, req.body);
      return sendSuccess(res, session, 'Study session logged successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getStudySessions(req, res, next) {
    try {
      const result = await studySessionService.getStudySessions(req.user.id, req.query);
      return sendSuccess(res, result.sessions, 'Study sessions retrieved successfully', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  async getStudySessionById(req, res, next) {
    try {
      const session = await studySessionService.getStudySessionById(req.user.id, req.params.id);
      return sendSuccess(res, session, 'Study session details retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async updateStudySession(req, res, next) {
    try {
      const session = await studySessionService.updateStudySession(req.user.id, req.params.id, req.body);
      return sendSuccess(res, session, 'Study session updated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async deleteStudySession(req, res, next) {
    try {
      const result = await studySessionService.deleteStudySession(req.user.id, req.params.id);
      return sendSuccess(res, result, 'Study session deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const studySessionController = new StudySessionController();
