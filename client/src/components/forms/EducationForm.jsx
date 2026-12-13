import React from 'react';
import { Plus, Trash2, GraduationCap } from 'lucide-react';

const EducationForm = ({ items = [], onChange }) => {
  const addEducation = () => {
    onChange([
      ...items,
      {
        institution: '',
        degree: '',
        field: '',
        graduation_date: '',
        gpa: '',
      },
    ]);
  };

  const updateItem = (idx, field, val) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">Academic Education</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Include degrees, institutions, graduation dates, and CGPA / percentage.
          </p>
        </div>
        <button
          type="button"
          onClick={addEducation}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Degree
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70">
          <GraduationCap className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No education entries yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Add your university degree (e.g., B.Tech in Information Technology).
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((edu, idx) => (
            <div
              key={edu._id || idx}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Education #{idx + 1}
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
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Institution / University
                  </label>
                  <input
                    type="text"
                    value={edu.institution || ''}
                    onChange={(e) => updateItem(idx, 'institution', e.target.value)}
                    placeholder="e.g., G. L. Bajaj Institute of Technology & Management"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree
                  </label>
                  <input
                    type="text"
                    value={edu.degree || ''}
                    onChange={(e) => updateItem(idx, 'degree', e.target.value)}
                    placeholder="e.g., Bachelor of Technology (B.Tech)"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Specialization / Branch
                  </label>
                  <input
                    type="text"
                    value={edu.field || ''}
                    onChange={(e) => updateItem(idx, 'field', e.target.value)}
                    placeholder="e.g., Information Technology"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Graduation Date / Year
                  </label>
                  <input
                    type="text"
                    value={edu.graduation_date || ''}
                    onChange={(e) => updateItem(idx, 'graduation_date', e.target.value)}
                    placeholder="e.g., June 2027"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    CGPA / Percentage
                  </label>
                  <input
                    type="text"
                    value={edu.gpa || ''}
                    onChange={(e) => updateItem(idx, 'gpa', e.target.value)}
                    placeholder="e.g., 8.74 / 10.0"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EducationForm;
