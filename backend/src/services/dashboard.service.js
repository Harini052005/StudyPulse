import { analyticsService } from './analytics.service.js';
import { recommendationService } from './recommendation.service.js';
import { insightService } from './insight.service.js';
import { studySessionService } from './studySession.service.js';
import { quizService } from './quiz.service.js';

class DashboardService {
  /**
   * Consolidated single dashboard service fetching all key dashboard data concurrently
   * @param {number} userId 
   */
  async getDashboardData(userId) {
    // Run all database analytical queries in parallel for peak performance
    const [
      dashboardStats,
      weeklyStats,
      subjectDistribution,
      topicAnalytics,
      recommendations,
      insights,
      recentSessionsData,
      quizTrendData
    ] = await Promise.all([
      analyticsService.getDashboardAnalytics(userId),
      analyticsService.getWeeklyAnalytics(userId),
      analyticsService.getSubjectAnalytics(userId),
      analyticsService.getTopicAnalytics(userId),
      recommendationService.getRecommendations(userId),
      insightService.getInsights(userId),
      studySessionService.getStudySessions(userId, { page: 1, limit: 5 }),
      quizService.getQuizResults(userId, { page: 1, limit: 7 })
    ]);

    // Top weak topics (limit to top 5 weakest)
    const weakTopics = topicAnalytics.slice(0, 5);

    return {
      summary: {
        totalStudyHours: dashboardStats.totalStudyHours,
        weeklyStudyHours: dashboardStats.weeklyStudyHours,
        monthlyStudyHours: dashboardStats.monthlyStudyHours,
        averageDailyStudyHours: dashboardStats.averageDailyStudyHours,
        averageFocusRating: dashboardStats.averageFocusRating,
        averageQuizScore: dashboardStats.averageQuizScore,
        studyStreak: dashboardStats.studyStreak,
        studyConsistency: dashboardStats.studyConsistency,
        strongestTopic: dashboardStats.strongestTopic,
        weakestTopic: dashboardStats.weakestTopic,
        mostStudiedTopic: dashboardStats.mostStudiedTopic,
        leastStudiedTopic: dashboardStats.leastStudiedTopic
      },
      weeklyStudy: weeklyStats.dailyBreakdown || [],
      weeklyGrowthPercentage: weeklyStats.growthPercentage,
      subjectDistribution: subjectDistribution || [],
      quizTrend: quizTrendData.quizzes || [],
      weakTopics,
      recommendations,
      insights,
      recentSessions: recentSessionsData.sessions || []
    };
  }
}

export const dashboardService = new DashboardService();
