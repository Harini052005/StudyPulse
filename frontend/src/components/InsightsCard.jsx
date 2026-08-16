import React from 'react';
import { Sparkles, TrendingUp, Flame, AlertCircle, Info, Award } from 'lucide-react';

export const InsightsCard = ({ insights = [] }) => {
  return (
    <div className="card-glass">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Smart Productivity Insights</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Automated macro trend and behavior detection</p>
        </div>
      </div>

      {insights.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
          💡 Complete more study sessions to unlock smart insights.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {insights.map((insight, index) => {
            const badgeClass = insight.severity === 'SUCCESS'
              ? 'badge-success'
              : (insight.severity === 'WARNING' ? 'badge-warning' : 'badge-info');

            return (
              <div key={index} className="card-inner flex items-center gap-3.5">
                <div>
                  {insight.type === 'STREAK_MILESTONE' ? (
                    <Flame className="w-5 h-5 text-orange-500" />
                  ) : insight.type === 'STUDY_SURGE' ? (
                    <TrendingUp className="w-5 h-5 text-emerald-500" />
                  ) : insight.type === 'STRONGEST_TOPIC' ? (
                    <Award className="w-5 h-5 text-purple-500" />
                  ) : insight.severity === 'WARNING' ? (
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  ) : (
                    <Info className="w-5 h-5 text-cyan-500" />
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {insight.message}
                  </p>
                </div>

                <span className={badgeClass}>
                  {insight.severity}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
