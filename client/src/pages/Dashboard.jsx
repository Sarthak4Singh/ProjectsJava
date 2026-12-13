import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import pdfToText from '../utils/pdfTextExtractor';
import {
  Plus,
  Upload,
  FileText,
  Trash2,
  Edit3,
  Copy,
  ExternalLink,
  Settings,
  LogOut,
  Sparkles,
  Loader2,
  Globe,
  Lock,
  X,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { computeQuickATSScore } from '../utils/atsClientScorer';
import LocalConfigModal from '../components/LocalConfigModal';

const SAMPLE_LEGACY_PDF_TEXT = `Ananya Sharma
Cloud & DevOps Engineer
ananya.sharma@techmail.in | +91 98104 55678 | Noida, Uttar Pradesh
linkedin.com/in/ananya-sharma-cloud | github.com/ananyacloud

PROFESSIONAL SUMMARY
I am a cloud and backend engineer who worked with Docker, AWS, Linux, Node.js, and Nginx. Looking for a DevOps or Cloud Engineering position to build automated deployment pipelines.

EXPERIENCE
Cloud Infrastructure Intern | Nimbus Systems Pvt. Ltd. | Jan 2026 - Jul 2026
• Worked on deploying Node.js microservices on Ubuntu Linux servers using Docker and Nginx.
• Helped automate GitHub Actions CI/CD workflows for staging and production builds.

PROJECTS
Zero-Downtime Container Orchestrator | Docker, Nginx, Bash, GitHub Actions
Built an automated blue-green deployment pipeline with health checks and TLS certificate renewal.

Serverless Log Telemetry Pipeline | Python, AWS Lambda, MongoDB
Created a real-time API error monitoring and alerting dashboard.

EDUCATION
G. L. Bajaj Institute of Technology & Management, Greater Noida
Bachelor of Technology in Information Technology | 2023 - 2027
CGPA: 8.85 / 10.0

TECHNICAL SKILLS
AWS, Docker, Kubernetes, Linux, Nginx, PM2, GitHub Actions, CI/CD, Node.js, Python, Bash, MongoDB, Terraform`;

const Dashboard = () => {
  const { user, resumes, setResumes, logout } = useAuth();
  const navigate = useNavigate();

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState('modern');
  const [newAccent, setNewAccent] = useState('#2563EB');
  const [creating, setCreating] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedPdfFile, setSelectedPdfFile] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [configOpen, setConfigOpen] = useState(false);

  const handleCreateResume = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/resumes/create', {
        title: newTitle.trim() || 'Untitled Resume',
        template: newTemplate,
        accent_color: newAccent,
        personal_info: {
          full_name: user?.name || '',
          email: user?.email || '',
        },
      });
      setResumes((prev) => [data.resume, ...prev]);
      setCreateOpen(false);
      setNewTitle('');
      toast.success('Blank resume initialized!');
      navigate(`/app/builder/${data.resume._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create resume.');
    } finally {
      setCreating(false);
    }
  };

  const normalizeExtractedPdfString = (raw = '') => {
    return raw
      .replace(/\ufb01/g, 'fi')
      .replace(/\ufb02/g, 'fl')
      .replace(/[ \t]+/g, ' ')
      .trim();
  };

  const handleUploadPdfSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPdfFile) {
      toast.error('Please select a PDF resume file first.');
      return;
    }

    setUploadingPdf(true);
    try {
      const rawText = await pdfToText(selectedPdfFile);
      const cleanedText = normalizeExtractedPdfString(rawText);

      if (!cleanedText || cleanedText.length < 15) {
        toast.error(
          'This PDF appears to contain scanned images without selectable text. Try another text-based PDF.'
        );
        setUploadingPdf(false);
        return;
      }

      const { data } = await api.post('/ai/upload-resume', {
        resumeText: cleanedText,
        title:
          uploadTitle.trim() ||
          selectedPdfFile.name.replace(/\.pdf$/i, '') ||
          'Imported Resume',
      });

      setResumes((prev) => [data.resume, ...prev]);
      setUploadOpen(false);
      setSelectedPdfFile(null);
      setUploadTitle('');
      toast.success('PDF parsed & mapped to all 6 resume sections!');
      navigate(`/app/builder/${data.resumeId}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to extract text from PDF file.'
      );
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleImportSampleLegacyText = async () => {
    setUploadingPdf(true);
    try {
      const { data } = await api.post('/ai/upload-resume', {
        resumeText: SAMPLE_LEGACY_PDF_TEXT,
        title: uploadTitle.trim() || 'Ananya Sharma — Cloud & DevOps (Imported)',
      });
      setResumes((prev) => [data.resume, ...prev]);
      setUploadOpen(false);
      setUploadTitle('');
      toast.success('Sample legacy resume parsed & hydrated into editor!');
      navigate(`/app/builder/${data.resumeId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sample import failed.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleDuplicate = async (resume) => {
    try {
      const { _id, createdAt, updatedAt, userId, ...copyFields } = resume;
      const { data } = await api.post('/resumes/create', {
        ...copyFields,
        title: `${resume.title} (Copy)`,
        public: false,
      });
      setResumes((prev) => [data.resume, ...prev]);
      toast.success('Resume duplicated!');
    } catch {
      toast.error('Failed to duplicate resume.');
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    try {
      const { data } = await api.put('/resumes/update', {
        resumeId: renameTarget._id,
        resumeData: { title: renameValue.trim() },
      });
      setResumes((prev) =>
        prev.map((r) => (r._id === renameTarget._id ? data.resume : r))
      );
      setRenameTarget(null);
      toast.success('Resume title updated!');
    } catch {
      toast.error('Failed to rename resume.');
    }
  };

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Permanently delete "${resume.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/resumes/delete/${resume._id}`);
      setResumes((prev) => prev.filter((r) => r._id !== resume._id));
      toast.success('Resume deleted.');
    } catch {
      toast.error('Could not delete resume.');
    }
  };

  const ACCENT_CHOICES = ['#2563EB', '#0F766E', '#7C3AED', '#0F172A', '#BE123C', '#B45309'];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Workspace Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base text-slate-900">
                AI Resume<span className="text-blue-600">Analyzer</span>
              </span>
              <span className="hidden md:inline-block ml-2 text-[11px] font-semibold text-slate-400">
                Workspace
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setConfigOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              title="Inspect local database & AI engine status"
            >
              <Settings className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Local Host & API Status</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-700">{user?.name}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Welcome + Quick Action Cards */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome, {user?.name?.split(' ')[0] || 'Candidate'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create targeted ATS-calibrated resumes, import an existing PDF curriculum vitae, or
            optimize bullet impact with AI.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="group p-5 rounded-2xl bg-white hover:bg-blue-50/40 border-2 border-dashed border-blue-300 hover:border-blue-500 text-left flex items-start gap-4 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Create Blank Resume</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Start fresh with guided 6-tab authoring across Classic, Modern, or Minimalist
                  ATS templates.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="group p-5 rounded-2xl bg-white hover:bg-violet-50/40 border-2 border-dashed border-violet-300 hover:border-violet-500 text-left flex items-start gap-4 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  Upload Existing PDF Resume
                  <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Client-side PDF.js extraction + AI schema hydration maps your legacy resume in
                  seconds.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* User Resumes Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Your Resumes ({resumes.length})
            </h2>
          </div>

          {resumes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">No resumes yet</h3>
              <p className="text-xs text-slate-500 mt-1">
                Click &ldquo;Create Blank Resume&rdquo; or &ldquo;Upload Existing PDF Resume&rdquo; above to begin.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resumes.map((r) => {
                const ats = computeQuickATSScore(r);
                const updatedDate = r.updatedAt
                  ? new Date(r.updatedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Just now';

                return (
                  <div
                    key={r._id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden"
                  >
                    <div
                      className="h-2"
                      style={{ backgroundColor: r.accent_color || '#2563EB' }}
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/app/builder/${r._id}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-blue-600 line-clamp-2"
                          >
                            {r.title}
                          </Link>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                              ats.overallScore >= 80
                                ? 'bg-emerald-100 text-emerald-800'
                                : ats.overallScore >= 70
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                            title="Estimated ATS Compatibility Score"
                          >
                            ATS {ats.overallScore}%
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {r.personal_info?.full_name || 'Unnamed Candidate'} ·{' '}
                          {r.personal_info?.profession || 'Role not set'}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold capitalize">
                            {r.template || 'classic'} template
                          </span>
                          {r.public ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                              <Globe className="w-3 h-3" />
                              Public Link Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-medium">
                              <Lock className="w-3 h-3" />
                              Private
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          Updated {updatedDate}
                        </span>

                        <div className="flex items-center gap-1">
                          {r.public && (
                            <Link
                              to={`/view/${r._id}`}
                              target="_blank"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition"
                              title="Open Public Recruiter Link"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setRenameTarget(r);
                              setRenameValue(r.title);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                            title="Rename title"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(r)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                            title="Duplicate resume"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(r)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete resume"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/app/builder/${r._id}`}
                            className="ml-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                          >
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Create Blank Resume Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateResume}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create Targeted Resume</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Resume Title
              </label>
              <input
                type="text"
                required
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Full Stack SDE — Product Companies"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Initial ATS Template
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['classic', 'modern', 'minimal'].map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setNewTemplate(tpl)}
                    className={`py-2 px-3 rounded-xl border font-bold capitalize transition ${
                      newTemplate === tpl
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Accent Theme Color
              </label>
              <div className="flex items-center gap-2.5">
                {ACCENT_CHOICES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setNewAccent(hex)}
                    className={`w-7 h-7 rounded-full border-2 transition ${
                      newAccent === hex ? 'scale-110 border-slate-900' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                {creating ? 'Creating...' : 'Launch Editor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Legacy PDF Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadPdfSubmit}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Import Existing PDF Resume
                </h3>
                <p className="text-xs text-slate-500">
                  Client-side PDF.js extraction + deterministic AI schema hydration
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Resume Title (Optional)
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Imported Resume — Software Engineer"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
              />
            </div>

            <label className="block p-6 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/40 hover:bg-violet-50/70 text-center cursor-pointer transition">
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setSelectedPdfFile(e.target.files?.[0] || null)}
              />
              <Upload className="w-8 h-8 text-violet-600 mx-auto mb-2" />
              {selectedPdfFile ? (
                <p className="text-xs font-bold text-violet-900 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {selectedPdfFile.name}
                </p>
              ) : (
                <>
                  <p className="text-xs font-bold text-slate-800">
                    Click to browse a local .PDF resume
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Extracts text locally in your browser — 96% bandwidth reduction
                  </p>
                </>
              )}
            </label>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600">
                Don&apos;t have a PDF handy right now?
              </span>
              <button
                type="button"
                disabled={uploadingPdf}
                onClick={handleImportSampleLegacyText}
                className="text-[11px] font-bold text-violet-700 hover:underline shrink-0"
              >
                Import Sample Legacy CV →
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingPdf || !selectedPdfFile}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold transition"
              >
                {uploadingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Extracting & Mapping...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Extract & Open Builder
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRenameSubmit}
            className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 p-6 space-y-4"
          >
            <h3 className="text-base font-extrabold text-slate-900">Rename Resume</h3>
            <input
              type="text"
              required
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
              >
                Save Title
              </button>
            </div>
          </form>
        </div>
      )}

      <LocalConfigModal open={configOpen} onClose={() => setConfigOpen(false)} />
    </div>
  );
};

export default Dashboard;
