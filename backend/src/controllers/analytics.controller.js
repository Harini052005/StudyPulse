import { analyticsService } from '../services/analytics.service.js';
import { sendSuccess } from '../utils/response.js';

class AnalyticsController {
  async getDashboardAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getDashboardAnalytics(req.user.id);
      return sendSuccess(res, data, 'Dashboard analytics retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getWeeklyAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getWeeklyAnalytics(req.user.id);
      return sendSuccess(res, data, 'Weekly productivity trends retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getSubjectAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getSubjectAnalytics(req.user.id);
      return sendSuccess(res, data, 'Subject level analytics retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getTopicAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getTopicAnalytics(req.user.id);
      return sendSuccess(res, data, 'Topic analytics and weakness rankings retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();
