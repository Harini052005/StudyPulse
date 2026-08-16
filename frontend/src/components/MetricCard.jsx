import React from 'react';

export const MetricCard = ({ icon: Icon, title, value, unit = '', badgeText }) => {
  return (
    <div className="card-glass relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-indigo-500/10 blur-xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {value !== undefined && value !== null ? value : 0}
        </span>
        {unit && (
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {unit}
          </span>
        )}
      </div>

      {badgeText && (
        <div className="mt-3">
          <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700/60">
            {badgeText}
          </span>
        </div>
      )}
    </div>
  );
};
