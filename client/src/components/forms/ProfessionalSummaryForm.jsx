import React, { useState } from 'react';
import { Sparkles, Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const ProfessionalSummaryForm = ({ value = '', onChange }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [previousDraft, setPreviousDraft] = useState(null);

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  const handleAIEnhance = async () => {
    if (!value.trim()) {
      toast.error('Write a rough 1-2 line draft first so AI can tailor it to your skills!');
      return;
    }

    setIsGenerating(true);
    const savedBefore = value;
    try {
      const { data } = await api.post('/ai/enhance-pro-sum', {
        userContent: value,
      });
      if (data?.enhancedContent) {
        setPreviousDraft(savedBefore);
        onChange(data.enhancedContent);
        toast.success(
          data.provider === 'gemini-cloud'
            ? 'Enhanced via Google Gemini LLM!'
            : 'Enhanced via Local Smart ATS Engine!'
        );
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'AI enhancement failed. Your draft is safe.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUndo = () => {
    if (previousDraft !== null) {
      onChange(previousDraft);
      setPreviousDraft(null);
      toast('Restored original draft.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-base font-bold text-slate-900">Executive Professional Summary</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Target 35–80 words highlighting your technical stack, domain focus, and core impact.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {previousDraft !== null && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={handleAIEnhance}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                AI Enhance
              </>
            )}
          </button>
        </div>
      </div>

      <textarea
        rows={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g., I am a final-year IT student skilled in React.js, Node.js, and MongoDB looking for a Full Stack Software Engineer role..."
        className="w-full p-3.5 text-sm leading-relaxed rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition"
      />

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Tip: Avoid first-person pronouns (&ldquo;I&rdquo;, &ldquo;my&rdquo;) for maximum ATS readability.
        </span>
        <span
          className={`font-semibold ${
            wordCount >= 30 && wordCount <= 90
              ? 'text-emerald-600'
              : wordCount > 0
              ? 'text-amber-600'
              : 'text-slate-400'
          }`}
        >
          {wordCount} words {wordCount >= 30 && wordCount <= 90 ? '✓ Optimal' : ''}
        </span>
      </div>
    </div>
  );
};

export default ProfessionalSummaryForm;
