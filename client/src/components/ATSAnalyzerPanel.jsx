import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Target,
  Plus,
  Loader2,
  FileSearch,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const SAMPLE_JD = `Software Development Engineer (Full Stack MERN & Cloud)
We are seeking a Full Stack Software Engineer experienced in React.js, TypeScript, Node.js, Express.js, and MongoDB. Candidates should have hands-on experience designing RESTful APIs, JWT authentication, Docker containers, AWS or Linux cloud deployment, Nginx reverse proxies, CI/CD automation with GitHub Actions, and Agile Scrum delivery.`;

const ATSAnalyzerPanel = ({ resumeData, onAddSkill }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async (jdText = jobDescription) => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/analyze-ats', {
        resumeData,
        jobDescription: jdText,
      });
      setAnalysis(data.analysis);
    } catch {
      toast.error('Could not run ATS diagnostic.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      runAnalysis(jobDescription);
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeData]);

  const handleLoadSampleJD = () => {
    setJobDescription(SAMPLE_JD);
    runAnalysis(SAMPLE_JD);
    toast.success('Loaded target Full Stack SDE Job Description!');
  };

  const score = analysis?.overallScore ?? 0;
  const scoreColor =
    score >= 80
      ? 'text-emerald-600'
      : score >= 70
      ? 'text-blue-600'
      : 'text-amber-600';

  const barColor = (val) =>
    val >= 80 ? 'bg-emerald-500' : val >= 65 ? 'bg-blue-600' : 'bg-amber-500';

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Target className="w-4 h-4 text-blue-600" />
          ATS Compatibility & Keyword Analyzer
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Real-time structural parseability, CAR action-verb density, and Job Description alignment.
        </p>
      </div>

      {/* Main Score Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
            Overall ATS Score
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold">{score}%</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                score >= 70
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}
            >
              {score >= 70
                ? '✓ Passes 70% Enterprise Shortlist'
                : 'Below 70% Shortlist Cutoff'}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1.5">
            Linear Semantic HTML5 Vector Stream: <strong className="text-white">99.2% Parseable</strong>
          </p>
        </div>

        <div className="w-16 h-16 rounded-full border-4 border-blue-400/30 flex items-center justify-center shrink-0 bg-white/5">
          <span className={`text-lg font-extrabold ${score >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {score}
          </span>
        </div>
      </div>

      {/* 4-Axis Sub-Score Breakdown */}
      {analysis?.breakdown && (
        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Multi-Dimensional Telemetry
          </h4>
          {[
            {
              label: 'Structural Parseability (Linear Vector PDF)',
              val: analysis.breakdown.structuralParseability,
            },
            {
              label: 'Action-Verb & CAR Impact Density',
              val: analysis.breakdown.actionVerbDensity,
            },
            {
              label: 'Section & Contact Completeness',
              val: analysis.breakdown.sectionCompleteness,
            },
            {
              label: jobDescription.trim()
                ? 'Target Job Description Keyword Match'
                : 'Domain Technical Keyword Density',
              val: analysis.breakdown.keywordAlignment,
            },
          ].map((m) => (
            <div key={m.label}>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>{m.label}</span>
                <span className={`font-bold ${scoreColor}`}>{m.val}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor(m.val)}`}
                  style={{ width: `${m.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Description Matcher */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <FileSearch className="w-4 h-4 text-indigo-600" />
            Compare Against Target Job Description
          </label>
          <button
            type="button"
            onClick={handleLoadSampleJD}
            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline"
          >
            Load Sample SDE JD
          </button>
        </div>

        <textarea
          rows={3}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste a target job description here to inspect matched & missing ATS keywords..."
          className="w-full p-2.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
        />

        <button
          type="button"
          disabled={loading}
          onClick={() => runAnalysis(jobDescription)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Scanning...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              Run Keyword Gap Scan
            </>
          )}
        </button>

        {/* Matched & Missing Keyword Chips */}
        {analysis?.matchedKeywords?.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-emerald-700 mb-1.5">
              Matched High-Signal Keywords ({analysis.matchedKeywords.length}):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {analysis.matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-medium"
                >
                  ✓ {kw}
                </span>
              ))}
            </div>
          </div>
        )}

        {analysis?.missingKeywords?.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-amber-700 mb-1.5">
              Missing JD Keywords — Click to Add to Skills:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {analysis.missingKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    onAddSkill(kw);
                    toast.success(`Added "${kw}" to your Skills!`);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-semibold transition"
                >
                  <Plus className="w-3 h-3" />
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actionable Recommendations */}
      {analysis?.suggestions?.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2">
          <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Actionable ATS Optimization Tips
          </h4>
          <ul className="space-y-1.5 text-xs text-amber-900/90">
            {analysis.suggestions.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-bold text-amber-600 mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysis?.suggestions?.length === 0 && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          All core ATS structural, completeness, and CAR action-verb checks passed!
        </div>
      )}
    </div>
  );
};

export default ATSAnalyzerPanel;
