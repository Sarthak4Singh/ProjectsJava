import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, FileText, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../utils/api';
import ResumePreview from '../components/ResumePreview';

const PublicResumeView = () => {
  const { resumeId } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/resumes/public/${resumeId}`)
      .then(({ data }) => {
        setResume(data.resume);
        setNotFound(false);
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [resumeId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (notFound || !resume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">Resume Not Found</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            This resume link either does not exist or public recruiter access has been disabled by
            the candidate.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
          >
            Go to AI Resume Analyzer
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200/70 print-shell">
      {/* Top Recruiter Action Bar (Hidden in Print Vector PDF) */}
      <header className="no-print sticky top-0 z-20 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="text-sm font-bold truncate">
              {resume.personal_info?.full_name || resume.title}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              Verified ATS Vector Profile
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Download Vector PDF
            </button>
          </div>
        </div>
      </header>

      <main className="py-8 px-4 print-shell">
        <ResumePreview data={resume} />
      </main>
    </div>
  );
};

export default PublicResumeView;
