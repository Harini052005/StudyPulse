import { dashboardService } from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/response.js';

class DashboardController {
  async getDashboard(req, res, next) {
    try {
      const data = await dashboardService.getDashboardData(req.user.id);
      return sendSuccess(res, data, 'Consolidated dashboard data retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
