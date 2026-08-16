import { analyticsService } from './analytics.service.js';

class RecommendationService {
  /**
   * Dynamically generate actionable revision and study recommendations based on user data
   * @param {number} userId 
   */
  async getRecommendations(userId) {
    const topicStats = await analyticsService.getTopicAnalytics(userId);
    const recommendations = [];

    for (const topic of topicStats) {
      const {
        topicId,
        topicName,
        subjectId,
        averageQuizScore,
        daysSinceLastStudy,
        totalStudyMinutes,
        averageFocus,
        quizzesTaken,
        sessionCount
      } = topic;

      // RULE 3: High Effort, Low Score (Highest Priority Strategy Change)
      if (totalStudyMinutes >= 120 && quizzesTaken > 0 && averageQuizScore < 60) {
        recommendations.push({
          type: 'STRATEGY_CHANGE',
          priority: 'HIGH',
          topicId,
          topic: topicName,
          subjectId,
          message: `You've spent ${totalStudyMinutes} minutes on ${topicName} but your quiz score averages ${averageQuizScore}%. Consider switching from passive reading to active recall or practice problems.`
        });
        continue;
      }

      // RULE 1: Low Quiz Performance (< 60%)
      if (quizzesTaken > 0 && averageQuizScore < 60) {
        recommendations.push({
          type: 'REVISION',
          priority: 'HIGH',
          topicId,
          topic: topicName,
          subjectId,
          message: `Revise ${topicName} fundamentals before taking another quiz. Current average quiz score is ${averageQuizScore}%.`
        });
      }

      // RULE 2: Study Gap / Idle for 5+ Days
      if (daysSinceLastStudy >= 5 && daysSinceLastStudy < 999) {
        recommendations.push({
          type: 'REVISION',
          priority: daysSinceLastStudy > 10 ? 'HIGH' : 'MEDIUM',
          topicId,
          topic: topicName,
          subjectId,
          message: `You haven't studied ${topicName} in ${daysSinceLastStudy} days. Schedule a quick revision session to retain memory.`
        });
      } else if (daysSinceLastStudy === 999 && sessionCount === 0) {
        recommendations.push({
          type: 'REVISION',
          priority: 'MEDIUM',
          topicId,
          topic: topicName,
          subjectId,
          message: `You haven't logged any study sessions for ${topicName} yet. Start with an introductory study block.`
        });
      }

      // RULE 4: Low Focus Rating (< 3.0)
      if (sessionCount > 0 && averageFocus > 0 && averageFocus < 3.0) {
        recommendations.push({
          type: 'FOCUS_OPTIMIZATION',
          priority: 'MEDIUM',
          topicId,
          topic: topicName,
          subjectId,
          message: `Your focus rating for ${topicName} is low (avg ${averageFocus}/5). Try short, 25-minute Pomodoro sessions to boost concentration.`
        });
      }

      // RULE 5: Consistent High Performance (>= 85% score, >= 60 mins study)
      if (quizzesTaken > 0 && averageQuizScore >= 85 && totalStudyMinutes >= 60) {
        recommendations.push({
          type: 'ADVANCED_PRACTICE',
          priority: 'LOW',
          topicId,
          topic: topicName,
          subjectId,
          message: `Great mastery in ${topicName} (${averageQuizScore}% avg quiz score)! Challenge yourself with advanced mock exams or past paper questions.`
        });
      }
    }

    // Sort by priority order: HIGH -> MEDIUM -> LOW
    const priorityOrder = { HIGH: 1, MEDIUM: 2, LOW: 3 };
    return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }
}

export const recommendationService = new RecommendationService();
