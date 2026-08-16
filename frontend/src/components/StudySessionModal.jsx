import React, { useState } from 'react';
import { X } from 'lucide-react';

export const StudySessionModal = ({ isOpen, onClose, subjects = [], onSubmit }) => {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [topicId, setTopicId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [focusRating, setFocusRating] = useState(4);
  const [notes, setNotes] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);

  if (!isOpen) return null;

  const currentSubject = subjects.find((s) => s.id === parseInt(subjectId, 10)) || subjects[0];
  const topics = currentSubject?.topics || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      subjectId: parseInt(subjectId || currentSubject?.id, 10),
      topicId: parseInt(topicId || topics[0]?.id || 1, 10),
      durationMinutes: parseInt(durationMinutes, 10),
      focusRating: parseInt(focusRating, 10),
      notes,
      sessionDate
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">Log Study Session</h3>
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
              <label className="form-label">Duration (Minutes)</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Focus Rating (1-5)</label>
              <select
                className="form-input"
                value={focusRating}
                onChange={(e) => setFocusRating(e.target.value)}
                required
              >
                <option value="5">5 - Deep Focus 🧠</option>
                <option value="4">4 - High Focus 🔥</option>
                <option value="3">3 - Moderate Focus ⚖️</option>
                <option value="2">2 - Low Focus 😴</option>
                <option value="1">1 - Distracted ❌</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Session Date</label>
            <input
              type="date"
              className="form-input"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Notes (Optional)</label>
            <textarea
              className="form-input"
              rows="3"
              placeholder="E.g., Practiced 5 LeetCode DP problems..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
