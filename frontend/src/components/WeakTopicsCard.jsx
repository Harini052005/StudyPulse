import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export const WeakTopicsCard = ({ weakTopics = [] }) => {
  const [expandedTopicId, setExpandedTopicId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedTopicId(expandedTopicId === id ? null : id);
  };

  return (
    <div className="card-glass">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-red-500/10 text-red-500">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Weak Topic Detection</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Multi-factor weakness algorithm analysis</p>
          </div>
        </div>
        <span className="badge-critical">
          {weakTopics.length} Critical Topics
        </span>
      </div>

      {weakTopics.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
          ✨ No weak topics detected! Keep up the balanced study sessions.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {weakTopics.map((topic) => {
            const isExpanded = expandedTopicId === topic.topicId;
            const score = topic.weaknessScore || 0;
            const scoreColorClass = score >= 70 ? 'text-red-500 bg-red-500' : (score >= 40 ? 'text-amber-500 bg-amber-500' : 'text-emerald-500 bg-emerald-500');

            return (
              <div key={topic.topicId} className="card-inner">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {topic.topicName}
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Subject: {topic.subjectName}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Score Gauge */}
                    <div className="text-right">
                      <span className={`text-lg font-extrabold ${scoreColorClass.split(' ')[0]}`}>
                        {score}/100
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        Weakness Score
                      </span>
                    </div>

                    <button
                      onClick={() => toggleExpand(topic.topicId)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700/60 rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${scoreColorClass.split(' ')[1]}`}
                    style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                  />
                </div>

                {/* Expandable Details */}
                {isExpanded && topic.weaknessBreakdown && (
                  <div className="mt-3 pt-3 border-t border-dashed border-slate-200 dark:border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Avg Quiz Score:</span>
                      <strong className="block font-bold text-slate-900 dark:text-white">{topic.averageQuizScore}%</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Days Idle:</span>
                      <strong className="block font-bold text-slate-900 dark:text-white">{topic.daysSinceLastStudy === 999 ? 'Never' : `${topic.daysSinceLastStudy} days`}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Avg Focus:</span>
                      <strong className="block font-bold text-slate-900 dark:text-white">{topic.averageFocus}/5</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Quiz Weakness:</span>
                      <strong className="block font-bold text-red-500">{topic.weaknessBreakdown.quizWeakness}%</strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
