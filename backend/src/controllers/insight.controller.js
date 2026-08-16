import { insightService } from '../services/insight.service.js';
import { sendSuccess } from '../utils/response.js';

class InsightController {
  async getInsights(req, res, next) {
    try {
      const insights = await insightService.getInsights(req.user.id);
      return sendSuccess(res, insights, 'Smart insights generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const insightController = new InsightController();
