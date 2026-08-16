import { analyticsService } from './analytics.service.js';

class InsightService {
  /**
   * Generate dynamic smart insights based on actual user data trends
   * @param {number} userId 
   */
  async getInsights(userId) {
    const dashboardStats = await analyticsService.getDashboardAnalytics(userId);
    const weeklyStats = await analyticsService.getWeeklyAnalytics(userId);
    const topicStats = await analyticsService.getTopicAnalytics(userId);

    const insights = [];

    // 1. Study Surge / Drop Insight
    if (weeklyStats.lastWeekHours > 0) {
      if (weeklyStats.growthPercentage >= 15) {
        insights.push({
          type: 'STUDY_SURGE',
          severity: 'SUCCESS',
          message: `Your weekly study time increased by ${weeklyStats.growthPercentage}% compared to last week!`,
          relatedTopicId: null
        });
      } else if (weeklyStats.growthPercentage <= -15) {
        insights.push({
          type: 'STUDY_DROP',
          severity: 'WARNING',
          message: `Your weekly study time decreased by ${Math.abs(weeklyStats.growthPercentage)}% compared to last week.`,
          relatedTopicId: null
        });
      }
    }

    // 2. Study Streak Milestone
    if (dashboardStats.studyStreak >= 3) {
      insights.push({
        type: 'STREAK_MILESTONE',
        severity: 'SUCCESS',
        message: `🔥 You are on a ${dashboardStats.studyStreak}-day study streak! Keep up the daily momentum.`,
        relatedTopicId: null
      });
    }

    // 3. Most Productive Day
    if (weeklyStats.dailyBreakdown && weeklyStats.dailyBreakdown.length > 0) {
      const sortedByHours = [...weeklyStats.dailyBreakdown].sort((a, b) => b.studyMinutes - a.studyMinutes);
      const topDay = sortedByHours[0];
      if (topDay.studyMinutes > 0) {
        insights.push({
          type: 'MOST_PRODUCTIVE_DAY',
          severity: 'INFO',
          message: `${topDay.dayName} was your most productive day this week with ${topDay.studyHours} hours logged.`,
          relatedTopicId: null
        });
      }
    }

    // 4. Topic-specific macro insights
    if (topicStats.length > 0) {
      // Weakest Topic
      const weakest = topicStats[0]; // sorted by weaknessScore desc
      if (weakest.weaknessScore >= 50) {
        insights.push({
          type: 'WEAKEST_TOPIC',
          severity: 'WARNING',
          message: `Topic needing most attention is '${weakest.topicName}' with a weakness score of ${weakest.weaknessScore}/100.`,
          relatedTopicId: weakest.topicId
        });
      }

      // Strongest Topic
      const sortedByQuiz = [...topicStats].sort((a, b) => b.averageQuizScore - a.averageQuizScore);
      const strongest = sortedByQuiz[0];
      if (strongest.averageQuizScore >= 75) {
        insights.push({
          type: 'STRONGEST_TOPIC',
          severity: 'SUCCESS',
          message: `Your highest performing topic is '${strongest.topicName}' with an average quiz score of ${strongest.averageQuizScore}%.`,
          relatedTopicId: strongest.topicId
        });
      }

      // High Effort, Low Score Anomaly
      const highEffortLowScore = topicStats.find(
        (t) => t.totalStudyMinutes >= 90 && t.quizzesTaken > 0 && t.averageQuizScore < 60
      );
      if (highEffortLowScore) {
        insights.push({
          type: 'HIGH_EFFORT_LOW_SCORE',
          severity: 'WARNING',
          message: `'${highEffortLowScore.topicName}' has high study duration (${highEffortLowScore.totalStudyHours} hrs) but a low average quiz score (${highEffortLowScore.averageQuizScore}%).`,
          relatedTopicId: highEffortLowScore.topicId
        });
      }
    }

    // Fallback info if user has brand new account with zero data
    if (insights.length === 0) {
      insights.push({
        type: 'GETTING_STARTED',
        severity: 'INFO',
        message: 'Welcome to StudyPulse! Log your first study session and quiz result to generate smart insights.',
        relatedTopicId: null
      });
    }

    return insights;
  }
}

export const insightService = new InsightService();
