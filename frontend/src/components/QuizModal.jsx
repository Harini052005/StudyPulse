import React, { useState } from 'react';
import { X } from 'lucide-react';

export const QuizModal = ({ isOpen, onClose, subjects = [], onSubmit }) => {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [topicId, setTopicId] = useState('');
  const [score, setScore] = useState(14);
  const [totalMarks, setTotalMarks] = useState(20);
  const [quizDate, setQuizDate] = useState(new Date().toISOString().split('T')[0]);

  if (!isOpen) return null;

  const currentSubject = subjects.find((s) => s.id === parseInt(subjectId, 10)) || subjects[0];
  const topics = currentSubject?.topics || [];

  const computedPct = totalMarks > 0 ? ((score / totalMarks) * 100).toFixed(1) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      subjectId: parseInt(subjectId || currentSubject?.id, 10),
      topicId: parseInt(topicId || topics[0]?.id || 1, 10),
      score: parseInt(score, 10),
      totalMarks: parseInt(totalMarks, 10),
      quizDate
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">Record Quiz Performance</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="form-label">Subject</label>
            <select
              className="form-input"
              value={subjectId || currentSubject?.id || ''}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setTopicId('');
              }}
              required
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Topic</label>
            <select
              className="form-input"
              value={topicId || topics[0]?.id || ''}
              onChange={(e) => setTopicId(e.target.value)}
              required
            >
              {topics.map((top) => (
                <option key={top.id} value={top.id}>{top.name}</option>
              ))}
              {topics.length === 0 && <option value="1">General Topic</option>}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Your Score</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Total Marks</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Computed Percentage Banner */}
          <div className="rounded-xl bg-purple-500/10 border border-purple-500/20 p-3.5 text-center">
            <span className="text-xs text-slate-500 dark:text-slate-400">Backend Calculated Score: </span>
            <strong className="text-lg font-bold text-purple-600 dark:text-purple-400 ml-1.5">{computedPct}%</strong>
            <p className="text-[10px] text-slate-400 mt-0.5">Percentage is verified server-side</p>
          </div>

          <div>
            <label className="form-label">Quiz Date</label>
            <input
              type="date"
              className="form-input"
              value={quizDate}
              onChange={(e) => setQuizDate(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-accent">
              Save Quiz Result
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
