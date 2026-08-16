import { Op, Sequelize } from 'sequelize';
import { StudySession, QuizResult, Subject, Topic } from '../models/index.js';
import {
  calculateStudyStreak,
  calculateTopicWeaknessScore,
  calculateGrowthPercentage
} from '../utils/calculations.js';

class AnalyticsService {
  /**
   * Calculate top-level dashboard metrics for authenticated user
   */
  async getDashboardAnalytics(userId) {
    // 1. Total study minutes & focus rating
    const sessionAgg = await StudySession.findOne({
      where: { userId },
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col('durationMinutes')), 'totalMinutes'],
        [Sequelize.fn('AVG', Sequelize.col('focusRating')), 'avgFocus'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalSessions']
      ],
      raw: true
    });

    const totalStudyMinutes = parseInt(sessionAgg.totalMinutes || 0, 10);
    const totalStudyHours = parseFloat((totalStudyMinutes / 60).toFixed(1));
    const averageFocusRating = sessionAgg.avgFocus ? parseFloat(parseFloat(sessionAgg.avgFocus).toFixed(1)) : 0;

    // 2. Quiz performance aggregation
    const quizAgg = await QuizResult.findOne({
      where: { userId },
      attributes: [
        [Sequelize.fn('AVG', Sequelize.col('percentage')), 'avgScore'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalQuizzes']
      ],
      raw: true
    });

    const averageQuizScore = quizAgg.avgScore ? parseFloat(parseFloat(quizAgg.avgScore).toFixed(1)) : 0;

    // 3. Date range calculations (Weekly & Monthly)
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const weeklyAgg = await StudySession.findOne({
      where: {
        userId,
        sessionDate: { [Op.gte]: sevenDaysAgo.toISOString().split('T')[0] }
      },
      attributes: [[Sequelize.fn('SUM', Sequelize.col('durationMinutes')), 'weeklyMinutes']],
      raw: true
    });

    const weeklyStudyHours = parseFloat(((parseInt(weeklyAgg.weeklyMinutes || 0, 10)) / 60).toFixed(1));

    const monthlyAgg = await StudySession.findOne({
      where: {
        userId,
        sessionDate: { [Op.gte]: thirtyDaysAgo.toISOString().split('T')[0] }
      },
      attributes: [[Sequelize.fn('SUM', Sequelize.col('durationMinutes')), 'monthlyMinutes']],
      raw: true
    });

    const monthlyStudyHours = parseFloat(((parseInt(monthlyAgg.monthlyMinutes || 0, 10)) / 60).toFixed(1));

    // 4. Study streak calculation
    const allSessions = await StudySession.findAll({
      where: { userId },
      attributes: ['sessionDate'],
      order: [['sessionDate', 'DESC']],
      raw: true
    });

    const sessionDates = [...new Set(allSessions.map((s) => s.sessionDate))];
    const studyStreak = calculateStudyStreak(sessionDates);

    // 5. Study consistency (% of past 30 days with at least 1 study session)
    const past30DaysSessions = sessionDates.filter((d) => d >= thirtyDaysAgo.toISOString().split('T')[0]);
    const studyConsistency = parseFloat(((past30DaysSessions.length / 30) * 100).toFixed(1));

    // 6. Average daily study time (hours per active day or 30-day average)
    const activeDaysCount = Math.max(1, sessionDates.length);
    const averageDailyStudyHours = parseFloat(((totalStudyMinutes / 60) / activeDaysCount).toFixed(1));

    // 7. Topic-level insights (Weakest, Strongest, Most studied, Least studied)
    const topicAnalytics = await this.getTopicAnalytics(userId);

    let weakestTopic = null;
    let strongestTopic = null;
    let mostStudiedTopic = null;
    let leastStudiedTopic = null;

    if (topicAnalytics.length > 0) {
      weakestTopic = topicAnalytics[0].topicName; // already sorted by weaknessScore desc

      const sortedByQuiz = [...topicAnalytics].sort((a, b) => b.averageQuizScore - a.averageQuizScore);
      strongestTopic = sortedByQuiz[0].topicName;

      const sortedByTime = [...topicAnalytics].sort((a, b) => b.totalStudyMinutes - a.totalStudyMinutes);
      mostStudiedTopic = sortedByTime[0].topicName;
      leastStudiedTopic = sortedByTime[sortedByTime.length - 1].topicName;
    }

    return {
      totalStudyHours,
      weeklyStudyHours,
      monthlyStudyHours,
      averageDailyStudyHours,
      averageFocusRating,
      averageQuizScore,
      studyStreak,
      studyConsistency,
      strongestTopic,
      weakestTopic,
      mostStudiedTopic,
      leastStudiedTopic,
      totalSessions: parseInt(sessionAgg.totalSessions || 0, 10),
      totalQuizzes: parseInt(quizAgg.totalQuizzes || 0, 10)
    };
  }

  /**
   * Get weekly study trend & week-over-week growth metrics
   */
  async getWeeklyAnalytics(userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      past7Days.push(d.toISOString().split('T')[0]);
    }

    const startDateCurrentWeek = past7Days[0];
    const endDateCurrentWeek = past7Days[6];

    const fourteenDaysAgo = new Date(today);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    const eightDaysAgo = new Date(today);
    eightDaysAgo.setDate(eightDaysAgo.getDate() - 7);

    const startDateLastWeek = fourteenDaysAgo.toISOString().split('T')[0];
    const endDateLastWeek = eightDaysAgo.toISOString().split('T')[0];

    // Current week sessions
    const currentWeekSessions = await StudySession.findAll({
      where: {
        userId,
        sessionDate: { [Op.between]: [startDateCurrentWeek, endDateCurrentWeek] }
      },
      raw: true
    });

    // Last week sessions
    const lastWeekSessions = await StudySession.findAll({
      where: {
        userId,
        sessionDate: { [Op.between]: [startDateLastWeek, endDateLastWeek] }
      },
      raw: true
    });

    const currentWeekMinutes = currentWeekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const lastWeekMinutes = lastWeekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

    const currentWeekHours = parseFloat((currentWeekMinutes / 60).toFixed(1));
    const lastWeekHours = parseFloat((lastWeekMinutes / 60).toFixed(1));

    const growthPercentage = calculateGrowthPercentage(currentWeekMinutes, lastWeekMinutes);

    // Group current week by day for chart output
    const dailyBreakdown = past7Days.map((dateStr) => {
      const daySessions = currentWeekSessions.filter((s) => s.sessionDate === dateStr);
      const minutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      const focusSum = daySessions.reduce((sum, s) => sum + s.focusRating, 0);
      const avgFocus = daySessions.length > 0 ? parseFloat((focusSum / daySessions.length).toFixed(1)) : 0;

      const dateObj = new Date(dateStr);
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

      return {
        date: dateStr,
        dayName,
        studyMinutes: minutes,
        studyHours: parseFloat((minutes / 60).toFixed(1)),
        averageFocus: avgFocus,
        sessionCount: daySessions.length
      };
    });

    const activeDays = dailyBreakdown.filter((d) => d.sessionCount > 0).length;
    const studyConsistency = parseFloat(((activeDays / 7) * 100).toFixed(1));

    const totalCurrentFocusSum = currentWeekSessions.reduce((sum, s) => sum + s.focusRating, 0);
    const averageFocus = currentWeekSessions.length > 0 ? parseFloat((totalCurrentFocusSum / currentWeekSessions.length).toFixed(1)) : 0;

    return {
      currentWeekHours,
      lastWeekHours,
      growthPercentage,
      studyConsistency,
      averageFocus,
      dailyBreakdown
    };
  }

  /**
   * Get subject level study time and quiz score aggregations
   */
  async getSubjectAnalytics(userId) {
    const userSubjects = await Subject.findAll({
      where: { userId },
      include: [
        {
          model: Topic,
          as: 'topics',
          attributes: ['id']
        }
      ]
    });

    const results = [];

    for (const subject of userSubjects) {
      // Aggregate sessions for subject
      const sessionAgg = await StudySession.findOne({
        where: { userId, subjectId: subject.id },
        attributes: [
          [Sequelize.fn('SUM', Sequelize.col('durationMinutes')), 'totalMinutes'],
          [Sequelize.fn('AVG', Sequelize.col('focusRating')), 'avgFocus'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'sessionCount']
        ],
        raw: true
      });

      // Aggregate quizzes for subject
      const quizAgg = await QuizResult.findOne({
        where: { userId, subjectId: subject.id },
        attributes: [
          [Sequelize.fn('AVG', Sequelize.col('percentage')), 'avgScore'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'quizCount']
        ],
        raw: true
      });

      const totalStudyMinutes = parseInt(sessionAgg.totalMinutes || 0, 10);
      const totalStudyHours = parseFloat((totalStudyMinutes / 60).toFixed(1));
      const averageFocus = sessionAgg.avgFocus ? parseFloat(parseFloat(sessionAgg.avgFocus).toFixed(1)) : 0;
      const averageQuizScore = quizAgg.avgScore ? parseFloat(parseFloat(quizAgg.avgScore).toFixed(1)) : 0;

      results.push({
        subjectId: subject.id,
        subjectName: subject.name,
        totalStudyMinutes,
        totalStudyHours,
        totalSessions: parseInt(sessionAgg.sessionCount || 0, 10),
        averageFocus,
        averageQuizScore,
        quizzesTaken: parseInt(quizAgg.quizCount || 0, 10),
        topicCount: subject.topics ? subject.topics.length : 0
      });
    }

    return results.sort((a, b) => b.totalStudyMinutes - a.totalStudyMinutes);
  }

  /**
   * Get topic analytics and Weak Topic Detection algorithm ranking
   */
  async getTopicAnalytics(userId) {
    const userTopics = await Topic.findAll({
      include: [
        {
          model: Subject,
          as: 'subject',
          where: { userId },
          attributes: ['id', 'name']
        }
      ]
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const topicResults = [];

    for (const topic of userTopics) {
      // 1. Session aggregates
      const sessionAgg = await StudySession.findOne({
        where: { userId, topicId: topic.id },
        attributes: [
          [Sequelize.fn('SUM', Sequelize.col('durationMinutes')), 'totalMinutes'],
          [Sequelize.fn('AVG', Sequelize.col('focusRating')), 'avgFocus'],
          [Sequelize.fn('MAX', Sequelize.col('sessionDate')), 'lastSessionDate'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'sessionCount']
        ],
        raw: true
      });

      const totalStudyMinutes = parseInt(sessionAgg.totalMinutes || 0, 10);
      const totalStudyHours = parseFloat((totalStudyMinutes / 60).toFixed(1));
      const averageFocus = sessionAgg.avgFocus ? parseFloat(parseFloat(sessionAgg.avgFocus).toFixed(1)) : null;
      const lastSessionDate = sessionAgg.lastSessionDate || null;

      let daysSinceLastStudy = null;
      if (lastSessionDate) {
        const lastDate = new Date(lastSessionDate);
        lastDate.setHours(0, 0, 0, 0);
        const diffTime = Math.abs(today - lastDate);
        daysSinceLastStudy = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      }

      // 2. Quiz aggregates
      const quizAgg = await QuizResult.findOne({
        where: { userId, topicId: topic.id },
        attributes: [
          [Sequelize.fn('AVG', Sequelize.col('percentage')), 'avgScore'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'quizCount']
        ],
        raw: true
      });

      const averageQuizPercentage = quizAgg.avgScore ? parseFloat(parseFloat(quizAgg.avgScore).toFixed(1)) : null;
      const quizzesTaken = parseInt(quizAgg.quizCount || 0, 10);

      // 3. Compute Weakness Score via reusable algorithm
      const { weaknessScore, breakdown } = calculateTopicWeaknessScore({
        averageQuizPercentage,
        daysSinceLastStudy,
        totalStudyMinutes,
        averageFocus
      });

      topicResults.push({
        topicId: topic.id,
        topicName: topic.name,
        subjectId: topic.subject.id,
        subjectName: topic.subject.name,
        weaknessScore,
        averageQuizScore: averageQuizPercentage !== null ? averageQuizPercentage : 0,
        daysSinceLastStudy: daysSinceLastStudy !== null ? daysSinceLastStudy : 999,
        averageFocus: averageFocus !== null ? averageFocus : 0,
        totalStudyMinutes,
        totalStudyHours,
        sessionCount: parseInt(sessionAgg.sessionCount || 0, 10),
        quizzesTaken,
        weaknessBreakdown: breakdown
      });
    }

    // Sort descending by weaknessScore (weakest topic first)
    return topicResults.sort((a, b) => b.weaknessScore - a.weaknessScore);
  }
}

export const analyticsService = new AnalyticsService();
