import { recommendationService } from '../services/recommendation.service.js';
import { sendSuccess } from '../utils/response.js';

class RecommendationController {
  async getRecommendations(req, res, next) {
    try {
      const recommendations = await recommendationService.getRecommendations(req.user.id);
      return sendSuccess(res, recommendations, 'Personalized revision recommendations generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const recommendationController = new RecommendationController();
