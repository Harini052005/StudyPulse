import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MetricCard } from './components/MetricCard';
import { WeakTopicsCard } from './components/WeakTopicsCard';
import { RecommendationsCard } from './components/RecommendationsCard';
import { InsightsCard } from './components/InsightsCard';
import { StudySessionModal } from './components/StudySessionModal';
import { QuizModal } from './components/QuizModal';
import { SubjectTopicModal } from './components/SubjectTopicModal';
import { AuthModal } from './components/AuthModal';

import { api, getMockDashboard } from './services/api';
import { Clock, Award, Flame, Star, Percent } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [useDemoData, setUseDemoData] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('studypulse_theme') || 'dark');

  // Dashboard Data State
  const [dashboardData, setDashboardData] = useState(getMockDashboard());
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals state
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Apply theme class to html root for Tailwind dark mode variant
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('studypulse_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Initial user check
  useEffect(() => {
    const token = localStorage.getItem('studypulse_token');
    if (token) {
      api.getProfile()
        .then((res) => {
          if (res.success) {
            setUser(res.data);
          }
        })
        .catch(() => {
          localStorage.removeItem('studypulse_token');
          setUseDemoData(true);
        });
    } else {
      setUseDemoData(true);
    }
  }, []);

  // Fetch Dashboard & Subjects Data
  const fetchData = async () => {
    if (useDemoData) {
      setDashboardData(getMockDashboard());
      setSubjects([
        {
          id: 1,
          name: 'Data Structures',
          description: 'CS Algorithms & Structures',
          topics: [
            { id: 1, name: 'Dynamic Programming' },
            { id: 2, name: 'Arrays & Strings' },
            { id: 3, name: 'Trees & Graphs' }
          ]
        },
        {
          id: 2,
          name: 'Web Development',
          description: 'Frontend & Backend Stack',
          topics: [
            { id: 4, name: 'React Hooks' },
            { id: 5, name: 'Node.js Express' }
          ]
        }
      ]);
      return;
    }

    setLoading(true);
    try {
      const [dashRes, subRes] = await Promise.all([
        api.getDashboard(),
        api.getSubjects()
      ]);

      if (dashRes.success) {
        setDashboardData(dashRes.data);
      }
      if (subRes.success) {
        setSubjects(subRes.data);
      }
    } catch (err) {
      console.warn('Backend unavailable, switching to Demo Mode');
      setUseDemoData(true);
      setDashboardData(getMockDashboard());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [useDemoData, user]);

  // Auth Handlers
  const handleLogin = async (credentials) => {
    const res = await api.login(credentials);
    if (res.success) {
      localStorage.setItem('studypulse_token', res.data.token);
      setUser(res.data.user);
      setUseDemoData(false);
    }
  };

  const handleRegister = async (userData) => {
    const res = await api.register(userData);
    if (res.success) {
      localStorage.setItem('studypulse_token', res.data.token);
      setUser(res.data.user);
      setUseDemoData(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('studypulse_token');
    setUser(null);
    setUseDemoData(true);
  };

  // Submit Handlers
  const handleCreateSession = async (sessionData) => {
    if (!useDemoData) {
      await api.createStudySession(sessionData);
    }
    fetchData();
  };

  const handleCreateQuiz = async (quizData) => {
    if (!useDemoData) {
      await api.createQuiz(quizData);
    }
    fetchData();
  };

  const handleCreateSubject = async (data) => {
    if (!useDemoData) {
      await api.createSubject(data);
    }
    fetchData();
  };

  const handleCreateTopic = async (data) => {
    if (!useDemoData) {
      await api.createTopic(data);
    }
    fetchData();
  };

  const handleDeleteSubject = async (id) => {
    if (!useDemoData) {
      await api.deleteSubject(id);
    }
    fetchData();
  };

  const summary = dashboardData?.summary || {};
  const weeklyStudy = dashboardData?.weeklyStudy || [];
  const maxWeeklyHours = Math.max(...weeklyStudy.map((d) => d.studyHours || 0), 1);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300">
      {/* Top Header */}
      <Header
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSessionModal={() => setIsSessionModalOpen(true)}
        onOpenQuizModal={() => setIsQuizModalOpen(true)}
        onOpenSubjectModal={() => setIsSubjectModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        useDemoData={useDemoData}
        onToggleDemo={() => setUseDemoData(!useDemoData)}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {/* Banner Notification for Demo Mode */}
        {useDemoData && (
          <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/15 flex items-center justify-between flex-wrap gap-3">
            <span className="text-sm font-medium text-amber-900 dark:text-amber-200">
              ✨ Currently viewing in <strong>Demo Mode</strong>. Login or start your local backend to enable live database persistence!
            </span>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition-colors cursor-pointer"
            >
              Sign In to Save Data
            </button>
          </div>
        )}

        {/* Top Summary KPI Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
          <MetricCard
            title="Total Study Hours"
            value={summary.totalStudyHours}
            unit="hrs"
            icon={Clock}
            badgeText={`${summary.weeklyStudyHours || 0} hrs this week`}
          />
          <MetricCard
            title="Average Quiz Score"
            value={summary.averageQuizScore}
            unit="%"
            icon={Award}
            badgeText={summary.strongestTopic ? `Best: ${summary.strongestTopic}` : 'No Quizzes Yet'}
          />
          <MetricCard
            title="Active Study Streak"
            value={summary.studyStreak}
            unit="Days 🔥"
            icon={Flame}
            badgeText="Daily Consistency"
          />
          <MetricCard
            title="Average Focus Rating"
            value={summary.averageFocusRating}
            unit="/ 5"
            icon={Star}
            badgeText="Deep Work Quality"
          />
          <MetricCard
            title="Study Consistency"
            value={summary.studyConsistency}
            unit="%"
            icon={Percent}
            badgeText="Past 30 Days Active"
          />
        </section>

        {/* Charts & Analytics Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Weekly Productivity Trend Chart */}
          <div className="card-glass">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Weekly Productivity Trend</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Daily study hours over the past 7 days</p>
              </div>
              <span className={`text-xs font-bold ${dashboardData?.weeklyGrowthPercentage >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {dashboardData?.weeklyGrowthPercentage >= 0 ? `+${dashboardData?.weeklyGrowthPercentage}%` : `${dashboardData?.weeklyGrowthPercentage}%`} WoW
              </span>
            </div>

            {/* Custom Bar Chart */}
            <div className="flex items-end justify-between gap-2 h-44 pt-6">
              {weeklyStudy.map((day, idx) => {
                const heightPct = Math.max(8, (day.studyHours / maxWeeklyHours) * 100);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                      {day.studyHours > 0 ? `${day.studyHours}h` : ''}
                    </span>
                    <div
                      className={`w-full max-w-[32px] rounded-t-md transition-all duration-500 ${
                        day.studyHours > 0
                          ? 'bg-gradient-to-t from-indigo-600 to-purple-600'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-bold">
                      {day.dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Distribution Card */}
          <div className="card-glass">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Subject Time Distribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Breakdown of study effort per subject</p>
            </div>

            <div className="flex flex-col gap-3.5">
              {(dashboardData?.subjectDistribution || []).map((sub, idx) => {
                const bgColors = ['bg-indigo-500', 'bg-cyan-500', 'bg-purple-500', 'bg-pink-500', 'bg-emerald-500'];
                const bgColor = bgColors[idx % bgColors.length];
                const widthPct = Math.min(100, Math.max(0, (sub.totalStudyHours / 15) * 100));
                return (
                  <div key={sub.subjectId} className="card-inner">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-bold text-slate-900 dark:text-white">{sub.subjectName}</span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{sub.totalStudyHours} hrs ({sub.averageQuizScore}% avg)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700/60 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${bgColor}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Intelligence Engines Grid: Weak Topics & Recommendations */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WeakTopicsCard weakTopics={dashboardData?.weakTopics || []} />
          <RecommendationsCard recommendations={dashboardData?.recommendations || []} />
        </section>

        {/* Smart Insights Feed */}
        <section className="mb-8">
          <InsightsCard insights={dashboardData?.insights || []} />
        </section>
      </main>

      {/* Modals */}
      <StudySessionModal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        subjects={subjects}
        onSubmit={handleCreateSession}
      />

      <QuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        subjects={subjects}
        onSubmit={handleCreateQuiz}
      />

      <SubjectTopicModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        subjects={subjects}
        onCreateSubject={handleCreateSubject}
        onCreateTopic={handleCreateTopic}
        onDeleteSubject={handleDeleteSubject}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    </div>
  );
}
