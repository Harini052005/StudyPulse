const API_BASE_URL = '/api';

/**
 * Helper to execute API requests with Authorization header
 */
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('studypulse_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'API Request Failed');
    }
    return data;
  } catch (error) {
    console.warn(`[API] Call to ${endpoint} failed:`, error.message);
    throw error;
  }
};

export const api = {
  // Auth
  register: (userData) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getProfile: () => fetchAPI('/auth/me'),

  // Subjects & Topics
  getSubjects: () => fetchAPI('/subjects'),
  createSubject: (data) => fetchAPI('/subjects', { method: 'POST', body: JSON.stringify(data) }),
  deleteSubject: (id) => fetchAPI(`/subjects/${id}`, { method: 'DELETE' }),

  getTopics: (subjectId) => fetchAPI(`/topics${subjectId ? `?subjectId=${subjectId}` : ''}`),
  createTopic: (data) => fetchAPI('/topics', { method: 'POST', body: JSON.stringify(data) }),
  deleteTopic: (id) => fetchAPI(`/topics/${id}`, { method: 'DELETE' }),

  // Study Sessions
  createStudySession: (data) => fetchAPI('/study-sessions', { method: 'POST', body: JSON.stringify(data) }),
  getStudySessions: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/study-sessions${query ? `?${query}` : ''}`);
  },

  // Quizzes
  createQuiz: (data) => fetchAPI('/quizzes', { method: 'POST', body: JSON.stringify(data) }),
  getQuizzes: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/quizzes${query ? `?${query}` : ''}`);
  },

  // Consolidated Dashboard & Analytics
  getDashboard: () => fetchAPI('/dashboard'),
  getAnalyticsDashboard: () => fetchAPI('/analytics/dashboard'),
  getWeeklyAnalytics: () => fetchAPI('/analytics/weekly'),
  getTopicAnalytics: () => fetchAPI('/analytics/topics'),
  getRecommendations: () => fetchAPI('/recommendations'),
  getInsights: () => fetchAPI('/insights')
};

// Fallback Mock Data generator for Demo Mode
export const getMockDashboard = () => ({
  summary: {
    totalStudyHours: 14.5,
    weeklyStudyHours: 8.5,
    monthlyStudyHours: 24.0,
    averageDailyStudyHours: 2.1,
    averageFocusRating: 4.2,
    averageQuizScore: 76.5,
    studyStreak: 5,
    studyConsistency: 85.0,
    strongestTopic: 'Arrays & Strings',
    weakestTopic: 'Dynamic Programming',
    mostStudiedTopic: 'Dynamic Programming',
    leastStudiedTopic: 'Graph Algorithms'
  },
  weeklyStudy: [
    { date: '2026-08-10', dayName: 'Mon', studyHours: 2.0, averageFocus: 4.0, sessionCount: 1 },
    { date: '2026-08-11', dayName: 'Tue', studyHours: 3.5, averageFocus: 4.5, sessionCount: 2 },
    { date: '2026-08-12', dayName: 'Wed', studyHours: 1.5, averageFocus: 3.8, sessionCount: 1 },
    { date: '2026-08-13', dayName: 'Thu', studyHours: 2.5, averageFocus: 4.2, sessionCount: 2 },
    { date: '2026-08-14', dayName: 'Fri', studyHours: 0.0, averageFocus: 0.0, sessionCount: 0 },
    { date: '2026-08-15', dayName: 'Sat', studyHours: 3.0, averageFocus: 4.6, sessionCount: 2 },
    { date: '2026-08-16', dayName: 'Sun', studyHours: 1.8, averageFocus: 4.1, sessionCount: 1 }
  ],
  weeklyGrowthPercentage: 28.5,
  subjectDistribution: [
    { subjectId: 1, subjectName: 'Data Structures', totalStudyHours: 8.0, averageQuizScore: 72.0 },
    { subjectId: 2, subjectName: 'Web Development', totalStudyHours: 4.5, averageQuizScore: 88.5 },
    { subjectId: 3, subjectName: 'Operating Systems', totalStudyHours: 2.0, averageQuizScore: 65.0 }
  ],
  weakTopics: [
    {
      topicId: 1,
      topicName: 'Dynamic Programming',
      subjectName: 'Data Structures',
      weaknessScore: 78,
      averageQuizScore: 58,
      daysSinceLastStudy: 6,
      averageFocus: 3.1,
      weaknessBreakdown: { quizWeakness: 42, studyGap: 42.86, lowStudyTime: 50, focusWeakness: 47.5 }
    },
    {
      topicId: 2,
      topicName: 'Process Synchronization',
      subjectName: 'Operating Systems',
      weaknessScore: 64,
      averageQuizScore: 62,
      daysSinceLastStudy: 8,
      averageFocus: 3.5,
      weaknessBreakdown: { quizWeakness: 38, studyGap: 57.14, lowStudyTime: 65, focusWeakness: 37.5 }
    }
  ],
  recommendations: [
    {
      type: 'STRATEGY_CHANGE',
      priority: 'HIGH',
      topic: 'Dynamic Programming',
      message: "You've spent 210 minutes on Dynamic Programming but quiz scores average 58%. Try active recall or problem practice instead of passive reading."
    },
    {
      type: 'REVISION',
      priority: 'MEDIUM',
      topic: 'Process Synchronization',
      message: "You haven't studied Process Synchronization in 8 days. Schedule a quick 30-minute review."
    },
    {
      type: 'ADVANCED_PRACTICE',
      priority: 'LOW',
      topic: 'CSS Flexbox & Grid',
      message: "Great mastery in CSS Flexbox & Grid (92% avg score)! Try building complex layout challenges."
    }
  ],
  insights: [
    {
      type: 'STUDY_SURGE',
      severity: 'SUCCESS',
      message: 'Your weekly study time increased by 28.5% compared to last week!'
    },
    {
      type: 'STREAK_MILESTONE',
      severity: 'SUCCESS',
      message: '🔥 You are on a 5-day study streak! Keep up the momentum.'
    },
    {
      type: 'MOST_PRODUCTIVE_DAY',
      severity: 'INFO',
      message: 'Tuesday was your most productive day this week with 3.5 hours logged.'
    }
  ],
  recentSessions: [
    { id: 1, subject: { name: 'Data Structures' }, topic: { name: 'Dynamic Programming' }, durationMinutes: 90, focusRating: 4, sessionDate: '2026-08-16' },
    { id: 2, subject: { name: 'Web Development' }, topic: { name: 'React Hooks' }, durationMinutes: 60, focusRating: 5, sessionDate: '2026-08-15' }
  ]
});
