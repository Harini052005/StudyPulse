import React from 'react';
import { Zap, BookOpen, CheckSquare, PlusCircle, User, LogOut, Sparkles, Sun, Moon } from 'lucide-react';

export const Header = ({
  user,
  theme,
  onToggleTheme,
  onOpenSessionModal,
  onOpenQuizModal,
  onOpenSubjectModal,
  onOpenAuthModal,
  onLogout,
  useDemoData,
  onToggleDemo
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-3.5 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              StudyPulse
            </h1>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Student Productivity Analyzer
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="btn-secondary"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
            <span className="capitalize">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* Demo Mode Toggle */}
          <button
            onClick={onToggleDemo}
            className="btn-secondary"
          >
            <Sparkles className={`w-4 h-4 ${useDemoData ? 'text-amber-500' : 'text-cyan-500'}`} />
            <span>{useDemoData ? 'Demo Mode' : 'Live API'}</span>
          </button>

          <button onClick={onOpenSubjectModal} className="btn-secondary">
            <BookOpen className="w-4 h-4" />
            <span>Subjects</span>
          </button>

          <button onClick={onOpenSessionModal} className="btn-primary">
            <PlusCircle className="w-4 h-4" />
            <span>Log Session</span>
          </button>

          <button onClick={onOpenQuizModal} className="btn-accent">
            <CheckSquare className="w-4 h-4" />
            <span>Log Quiz</span>
          </button>

          {user ? (
            <button onClick={onLogout} className="btn-secondary" title={`Logged in as ${user.email}`}>
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          ) : (
            <button onClick={onOpenAuthModal} className="btn-secondary">
              <User className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
