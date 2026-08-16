import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

export const SubjectTopicModal = ({ isOpen, onClose, subjects = [], onCreateSubject, onCreateTopic, onDeleteSubject }) => {
  const [activeTab, setActiveTab] = useState('add-subject');

  // Subject Form state
  const [subjectName, setSubjectName] = useState('');
  const [subjectDesc, setSubjectDesc] = useState('');

  // Topic Form state
  const [targetSubjectId, setTargetSubjectId] = useState(subjects[0]?.id || '');
  const [topicName, setTopicName] = useState('');
  const [topicDesc, setTopicDesc] = useState('');

  if (!isOpen) return null;

  const handleCreateSubject = (e) => {
    e.preventDefault();
    if (!subjectName.trim()) return;
    onCreateSubject({ name: subjectName.trim(), description: subjectDesc.trim() });
    setSubjectName('');
    setSubjectDesc('');
  };

  const handleCreateTopic = (e) => {
    e.preventDefault();
    const sid = targetSubjectId || subjects[0]?.id;
    if (!sid || !topicName.trim()) return;
    onCreateTopic({ subjectId: parseInt(sid, 10), name: topicName.trim(), description: topicDesc.trim() });
    setTopicName('');
    setTopicDesc('');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card max-w-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Subjects & Topics Manager</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('add-subject')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'add-subject' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Add Subject
          </button>
          <button
            onClick={() => setActiveTab('add-topic')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'add-topic' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Add Topic
          </button>
          <button
            onClick={() => setActiveTab('view-all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'view-all' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            View All ({subjects.length})
          </button>
        </div>

        {activeTab === 'add-subject' && (
          <form onSubmit={handleCreateSubject} className="flex flex-col gap-4">
            <div>
              <label className="form-label">Subject Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., Operating Systems, Web Development"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Description (Optional)</label>
              <textarea
                className="form-input"
                rows="3"
                placeholder="Course curriculum and overview..."
                value={subjectDesc}
                onChange={(e) => setSubjectDesc(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <button type="submit" className="btn-primary">
                <Plus className="w-4 h-4" /> Save Subject
              </button>
            </div>
          </form>
        )}

        {activeTab === 'add-topic' && (
          <form onSubmit={handleCreateTopic} className="flex flex-col gap-4">
            <div>
              <label className="form-label">Belongs to Subject</label>
              <select
                className="form-input"
                value={targetSubjectId || subjects[0]?.id || ''}
                onChange={(e) => setTargetSubjectId(e.target.value)}
                required
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Topic Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., Dynamic Programming, Linked Lists"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Description (Optional)</label>
              <textarea
                className="form-input"
                rows="2"
                placeholder="Sub-topic notes..."
                value={topicDesc}
                onChange={(e) => setTopicDesc(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <button type="submit" className="btn-primary">
                <Plus className="w-4 h-4" /> Save Topic
              </button>
            </div>
          </form>
        )}

        {activeTab === 'view-all' && (
          <div className="max-h-80 overflow-y-auto flex flex-col gap-3 pr-1">
            {subjects.map((sub) => (
              <div key={sub.id} className="card-inner">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sub.name}</h4>
                  <button
                    onClick={() => onDeleteSubject(sub.id)}
                    className="text-red-500 hover:text-red-600 transition-colors p-1"
                    title="Delete subject"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {sub.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub.description}</p>}

                {sub.topics && sub.topics.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {sub.topics.map((t) => (
                      <span key={t.id} className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                        {t.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
