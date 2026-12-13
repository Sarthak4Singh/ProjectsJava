import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, Loader2, RotateCcw, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const ExperienceForm = ({ items = [], onChange }) => {
  const [generatingIdx, setGeneratingIdx] = useState(null);
  const [undoMap, setUndoMap] = useState({});

  const addExperience = () => {
    onChange([
      ...items,
      {
        company: '',
        position: '',
        start_date: '',
        end_date: '',
        is_current: false,
        description: '',
      },
    ]);
  };

  const updateItem = (idx, field, val) => {
    const next = items.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: val };
      if (field === 'is_current' && val === true) {
        updated.end_date = 'Present';
      }
      return updated;
    });
    onChange(next);
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const handleEnhanceBullets = async (idx) => {
    const entry = items[idx];
    if (!entry?.description?.trim()) {
      toast.error('Enter rough responsibilities first so AI can rewrite them into CAR bullets!');
      return;
    }

    setGeneratingIdx(idx);
    const original = entry.description;
    try {
      const { data } = await api.post('/ai/enhance-job-desc', {
        userContent: entry.description,
        position: entry.position,
        company: entry.company,
      });
      if (data?.enhancedContent) {
        setUndoMap((prev) => ({ ...prev, [idx]: original }));
        updateItem(idx, 'description', data.enhancedContent);
        toast.success(
          data.provider === 'gemini-cloud'
            ? 'Rewritten into CAR bullets via Google Gemini!'
            : 'Rewritten into CAR action-verb bullets!'
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enhancement failed. Draft preserved.');
    } finally {
      setGeneratingIdx(null);
    }
  };

  const handleUndo = (idx) => {
    if (undoMap[idx] !== undefined) {
      updateItem(idx, 'description', undoMap[idx]);
      setUndoMap((prev) => {
        const copy = { ...prev };
        delete copy[idx];
        return copy;
      });
      toast('Restored original experience description.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">Chronological Work Experience</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Add internships, full-time roles, or leadership positions with CAR (Challenge–Action–Result) bullets.
          </p>
        </div>
        <button
          type="button"
          onClick={addExperience}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Role
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70">
          <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No work experience added yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Add internships, freelance engineering, or campus technical leadership roles.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((exp, idx) => (
            <div
              key={exp._id || idx}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Experience #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                  title="Remove role"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Job Title / Position
                  </label>
                  <input
                    type="text"
                    value={exp.position || ''}
                    onChange={(e) => updateItem(idx, 'position', e.target.value)}
                    placeholder="e.g., Full Stack Developer Intern"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={exp.company || ''}
                    onChange={(e) => updateItem(idx, 'company', e.target.value)}
                    placeholder="e.g., TechNova Cloud Solutions"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="text"
                    value={exp.start_date || ''}
                    onChange={(e) => updateItem(idx, 'start_date', e.target.value)}
                    placeholder="e.g., May 2026 or 2026-05"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="text"
                    disabled={exp.is_current}
                    value={exp.is_current ? 'Present' : exp.end_date || ''}
                    onChange={(e) => updateItem(idx, 'end_date', e.target.value)}
                    placeholder="e.g., Aug 2026"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(exp.is_current)}
                  onChange={(e) => updateItem(idx, 'is_current', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Currently working here
              </label>

              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Impact & Responsibilities (CAR Bullets)
                  </label>
                  <div className="flex items-center gap-1.5">
                    {undoMap[idx] !== undefined && (
                      <button
                        type="button"
                        onClick={() => handleUndo(idx)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Undo
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={generatingIdx === idx}
                      onClick={() => handleEnhanceBullets(idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 disabled:opacity-60 text-white text-[11.5px] font-semibold transition"
                    >
                      {generatingIdx === idx ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Rewriting...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          AI Enhance (CAR)
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={exp.description || ''}
                  onChange={(e) => updateItem(idx, 'description', e.target.value)}
                  placeholder="Write rough duties (e.g., 'Worked on a machine learning model for customer churn using Python and pandas') and click AI Enhance..."
                  className="w-full p-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExperienceForm;
