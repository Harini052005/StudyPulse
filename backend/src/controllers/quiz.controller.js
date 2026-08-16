import { quizService } from '../services/quiz.service.js';
import { sendSuccess } from '../utils/response.js';

class QuizController {
  async createQuizResult(req, res, next) {
    try {
      const quiz = await quizService.createQuizResult(req.user.id, req.body);
      return sendSuccess(res, quiz, 'Quiz result logged successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getQuizResults(req, res, next) {
    try {
      const result = await quizService.getQuizResults(req.user.id, req.query);
      return sendSuccess(res, result.quizzes, 'Quiz results retrieved successfully', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  async getQuizResultById(req, res, next) {
    try {
      const quiz = await quizService.getQuizResultById(req.user.id, req.params.id);
      return sendSuccess(res, quiz, 'Quiz result details retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async updateQuizResult(req, res, next) {
    try {
      const quiz = await quizService.updateQuizResult(req.user.id, req.params.id, req.body);
      return sendSuccess(res, quiz, 'Quiz result updated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async deleteQuizResult(req, res, next) {
    try {
      const result = await quizService.deleteQuizResult(req.user.id, req.params.id);
      return sendSuccess(res, result, 'Quiz result deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const quizController = new QuizController();
