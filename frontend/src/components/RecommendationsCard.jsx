import React from 'react';
import { Lightbulb, Target, RefreshCw } from 'lucide-react';

export const RecommendationsCard = ({ recommendations = [] }) => {
  return (
    <div className="card-glass">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Adaptive Revision Recommendations</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Dynamically generated study advice</p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
          👍 No urgent recommendations right now. Great job keeping up!
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {recommendations.map((rec, index) => {
            const badgeClass = rec.priority === 'HIGH'
              ? 'badge-critical'
              : (rec.priority === 'MEDIUM' ? 'badge-warning' : 'badge-success');
            
            return (
              <div key={index} className="card-inner flex items-start gap-3.5">
                <div className="mt-0.5">
                  {rec.type === 'STRATEGY_CHANGE' ? (
                    <RefreshCw className="w-4 h-4 text-amber-500" />
                  ) : rec.type === 'REVISION' ? (
                    <Target className="w-4 h-4 text-red-500" />
                  ) : (
                    <Lightbulb className="w-4 h-4 text-emerald-500" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {rec.topic || 'General Topic'}
                    </span>
                    <span className={badgeClass}>
                      {rec.priority} Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
