import React, { useState } from 'react';
import { Plus, Trash2, FolderGit2, Sparkles, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const ProjectForm = ({ items = [], onChange }) => {
  const [generatingIdx, setGeneratingIdx] = useState(null);

  const addProject = () => {
    onChange([
      ...items,
      {
        name: '',
        type: '',
        link: '',
        description: '',
      },
    ]);
  };

  const updateItem = (idx, field, val) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const handleEnhanceProject = async (idx) => {
    const proj = items[idx];
    if (!proj?.description?.trim()) {
      toast.error('Write a short project overview first!');
      return;
    }
    setGeneratingIdx(idx);
    try {
      const { data } = await api.post('/ai/enhance-job-desc', {
        userContent: proj.description,
        position: proj.name || 'Technical Project',
        company: proj.type || 'Engineering Stack',
      });
      if (data?.enhancedContent) {
        updateItem(idx, 'description', data.enhancedContent);
        toast.success('Project description enhanced with CAR impact bullets!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI enhancement failed.');
    } finally {
      setGeneratingIdx(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">Technical & Academic Projects</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Showcase full-stack apps, ML models, or open-source builds with live/GitHub links.
          </p>
        </div>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Project
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70">
          <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No projects added yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Add 2–3 standout projects with technologies used and measurable architecture highlights.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((proj, idx) => (
            <div
              key={proj._id || idx}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Project #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={proj.name || ''}
                    onChange={(e) => updateItem(idx, 'name', e.target.value)}
                    placeholder="e.g., Fullstack AI Resume Analyzer"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tech Stack / Category
                  </label>
                  <input
                    type="text"
                    value={proj.type || ''}
                    onChange={(e) => updateItem(idx, 'type', e.target.value)}
                    placeholder="e.g., MERN + Gemini AI + ImageKit"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GitHub / Live URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={proj.link || ''}
                    onChange={(e) => updateItem(idx, 'link', e.target.value)}
                    placeholder="e.g., github.com/username/ai-resume-analyzer"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Description & Key Outcomes
                  </label>
                  <button
                    type="button"
                    disabled={generatingIdx === idx}
                    onClick={() => handleEnhanceProject(idx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 disabled:opacity-60 text-white text-[11.5px] font-semibold transition"
                  >
                    {generatingIdx === idx ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Optimizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" />
                        AI Enhance
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={proj.description || ''}
                  onChange={(e) => updateItem(idx, 'description', e.target.value)}
                  placeholder="Describe architecture, problem solved, and performance metrics..."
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

export default ProjectForm;
