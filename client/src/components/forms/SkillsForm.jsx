import React, { useState } from 'react';
import { Plus, X, Cpu } from 'lucide-react';

const SUGGESTED_SKILLS = [
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'TypeScript',
  'JavaScript (ES6+)',
  'Python',
  'Tailwind CSS',
  'RESTful APIs',
  'SQL / PostgreSQL',
  'Docker',
  'AWS',
  'Git & GitHub',
  'Machine Learning',
  'System Design',
  'JWT Security',
];

const SkillsForm = ({ skills = [], onChange }) => {
  const [draft, setDraft] = useState('');

  const addSkill = (raw) => {
    const entries = String(raw)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (entries.length === 0) return;

    const updated = [...skills];
    for (const item of entries) {
      if (!updated.some((s) => s.toLowerCase() === item.toLowerCase())) {
        updated.push(item);
      }
    }
    onChange(updated);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(draft);
    }
  };

  const removeSkill = (idx) => {
    onChange(skills.filter((_, i) => i !== idx));
  };

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (sug) => !skills.some((s) => s.toLowerCase() === sug.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">Normalized Technical Skills</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Add 8–16 domain-specific languages, frameworks, databases, and cloud tools for ATS keyword indexing.
        </p>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type skill(s), comma-separated, and press Enter..."
          className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
        />
        <button
          type="button"
          onClick={() => addSkill(draft)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Current Skill Pills */}
      {skills.length === 0 ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70">
          <Cpu className="w-7 h-7 text-slate-400 mx-auto mb-1.5" />
          <p className="text-xs text-slate-500">
            No skills added yet. Click quick-add suggestions below or type your own.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          {skills.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 text-blue-800 border border-blue-600/20 text-xs font-semibold"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                className="hover:text-rose-600 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Quick Suggestions */}
      {availableSuggestions.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2">
            Quick-Add High-Demand ATS Keywords:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableSuggestions.slice(0, 12).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => addSkill(sug)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-medium transition"
              >
                <Plus className="w-3 h-3 text-blue-500" />
                {sug}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsForm;
