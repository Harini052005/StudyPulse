/**
 * Calculate current consecutive day study streak
 * @param {Array<string>} sessionDates - Sorted array of unique YYYY-MM-DD date strings (descending or ascending)
 * @returns {number} streak count in days
 */
export const calculateStudyStreak = (sessionDates) => {
  if (!sessionDates || sessionDates.length === 0) return 0;

  // Convert to set of unique date strings YYYY-MM-DD
  const dateSet = new Set(sessionDates);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const formatDateStr = (d) => d.toISOString().split('T')[0];

  const todayStr = formatDateStr(today);
  const yesterdayStr = formatDateStr(yesterday);

  // Check if active today or yesterday
  let checkDate = dateSet.has(todayStr) ? today : (dateSet.has(yesterdayStr) ? yesterday : null);

  if (!checkDate) {
    return 0;
  }

  let streak = 0;
  while (true) {
    const dateStr = formatDateStr(checkDate);
    if (dateSet.has(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
};

/**
 * Calculate Weakness Score for a Topic using the multi-factor explainable algorithm:
 * weaknessScore = (quizWeakness * 0.50) + (studyGap * 0.25) + (lowStudyTime * 0.15) + (focusWeakness * 0.10)
 * 
 * @param {object} params
 * @param {number|null} params.averageQuizPercentage
 * @param {number|null} params.daysSinceLastStudy
 * @param {number} params.totalStudyMinutes
 * @param {number|null} params.averageFocus
 */
export const calculateTopicWeaknessScore = ({ averageQuizPercentage, daysSinceLastStudy, totalStudyMinutes, averageFocus }) => {
  // 1. quizWeakness (0 to 100) - default 50 if no quiz taken
  const quizWeakness = averageQuizPercentage !== null ? Math.max(0, 100 - averageQuizPercentage) : 50;

  // 2. studyGap (0 to 100) - maxed out at 14 days idle
  let studyGap = 100;
  if (daysSinceLastStudy !== null) {
    studyGap = Math.min(100, (daysSinceLastStudy / 14) * 100);
  }

  // 3. lowStudyTime (0 to 100) - target benchmark 180 minutes (3 hours)
  const lowStudyTime = Math.max(0, 100 - ((totalStudyMinutes / 180) * 100));

  // 4. focusWeakness (0 to 100) - scale 1-5 focus rating
  const focusWeakness = averageFocus !== null ? ((5 - averageFocus) / 4) * 100 : 50;

  // Compute weighted score
  const weaknessScore = Math.round(
    (quizWeakness * 0.50) +
    (studyGap * 0.25) +
    (lowStudyTime * 0.15) +
    (focusWeakness * 0.10)
  );

  return {
    weaknessScore: Math.min(100, Math.max(0, weaknessScore)),
    breakdown: {
      quizWeakness: parseFloat(quizWeakness.toFixed(2)),
      studyGap: parseFloat(studyGap.toFixed(2)),
      lowStudyTime: parseFloat(lowStudyTime.toFixed(2)),
      focusWeakness: parseFloat(focusWeakness.toFixed(2))
    }
  };
};

/**
 * Calculate week-over-week percentage growth
 * @param {number} currentWeekMins 
 * @param {number} lastWeekMins 
 * @returns {number} growth percentage
 */
export const calculateGrowthPercentage = (currentWeekMins, lastWeekMins) => {
  if (lastWeekMins === 0) {
    return currentWeekMins > 0 ? 100 : 0;
  }
  const growth = ((currentWeekMins - lastWeekMins) / lastWeekMins) * 100;
  return parseFloat(growth.toFixed(1));
};
