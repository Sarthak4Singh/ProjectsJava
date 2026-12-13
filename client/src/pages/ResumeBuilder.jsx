import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Printer,
  Share2,
  Globe,
  Lock,
  Palette,
  Layout,
  User,
  FileText,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Cpu,
  Target,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { computeQuickATSScore } from '../utils/atsClientScorer';
import ResumePreview from '../components/ResumePreview';
import PersonalInfoForm from '../components/forms/PersonalInfoForm';
import ProfessionalSummaryForm from '../components/forms/ProfessionalSummaryForm';
import ExperienceForm from '../components/forms/ExperienceForm';
import EducationForm from '../components/forms/EducationForm';
import ProjectForm from '../components/forms/ProjectForm';
import SkillsForm from '../components/forms/SkillsForm';
import ATSAnalyzerPanel from '../components/ATSAnalyzerPanel';

const TABS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'ats', label: 'ATS Analyzer', icon: Target },
];

const ACCENT_SWATCHES = [
  { name: 'Royal Blue', hex: '#2563EB' },
  { name: 'Emerald Teal', hex: '#0F766E' },
  { name: 'Electric Violet', hex: '#7C3AED' },
  { name: 'Executive Slate', hex: '#0F172A' },
  { name: 'Crimson Rose', hex: '#BE123C' },
  { name: 'Amber Gold', hex: '#B45309' },
  { name: 'Ocean Cyan', hex: '#0284C7' },
];

const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { setResumes } = useAuth();

  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  const [removeBackground, setRemoveBackground] = useState(true);
  const [rawPortraitFile, setRawPortraitFile] = useState(null);
  const [processedPortraitFile, setProcessedPortraitFile] = useState(null);

  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/resumes/get/${resumeId}`)
      .then(({ data }) => {
        setResumeData(data.resume);
        setDirty(false);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Resume not found.');
        navigate('/app');
      })
      .finally(() => setLoading(false));
  }, [resumeId, navigate]);

  const updateResumeSlice = (patch) => {
    setResumeData((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const handleSave = useCallback(
    async (overridePatch = null, silent = false) => {
      if (!resumeData) return;
      setSaving(true);
      try {
        const payloadObj = overridePatch
          ? { ...resumeData, ...overridePatch }
          : resumeData;

        const formData = new FormData();
        formData.append('resumeId', resumeId);
        formData.append('resumeData', JSON.stringify(payloadObj));
        formData.append('removeBackground', String(removeBackground));

        if (processedPortraitFile) {
          formData.append('image', processedPortraitFile);
        }

        const { data } = await api.put('/resumes/update', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        setResumeData(data.resume);
        setProcessedPortraitFile(null);
        setDirty(false);
        setResumes((prev) =>
          prev.map((r) => (r._id === data.resume._id ? data.resume : r))
        );

        if (!silent) {
          toast.success('Resume saved to database!');
        }
        return data.resume;
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to save changes.');
      } finally {
        setSaving(false);
      }
    },
    [resumeData, resumeId, removeBackground, processedPortraitFile, setResumes]
  );

  // Ctrl+S / Cmd+S keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const handleTogglePublic = async () => {
    const nextPublic = !resumeData.public;
    const saved = await handleSave({ public: nextPublic }, true);
    if (saved) {
      if (nextPublic) {
        const publicUrl = `${window.location.origin}/view/${resumeId}`;
        navigator.clipboard?.writeText(publicUrl).catch(() => {});
        toast.success('Public link enabled & copied to clipboard!');
      } else {
        toast('Public sharing disabled — resume is now private.');
      }
    }
  };

  const handleCopyShareUrl = () => {
    const publicUrl = `${window.location.origin}/view/${resumeId}`;
    navigator.clipboard?.writeText(publicUrl);
    toast.success('Public recruiter URL copied!');
  };

  const handlePrintPDF = async () => {
    if (dirty) {
      await handleSave(null, true);
    }
    window.print();
  };

  if (loading || !resumeData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const ats = computeQuickATSScore(resumeData);
  const currentTabIndex = TABS.findIndex((t) => t.id === activeTab);

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden print-shell">
      {/* Sticky Top Builder Action Bar (Hidden in Print PDF) */}
      <header className="no-print sticky top-0 bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0 z-30">
        {/* Left: Back + Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/app"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
            title="Back to Workspace Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <input
            type="text"
            value={resumeData.title || ''}
            onChange={(e) => updateResumeSlice({ title: e.target.value })}
            className="text-sm font-extrabold text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-1 focus:outline-none max-w-[190px] sm:max-w-[260px] truncate"
            title="Click to edit resume title"
          />

          {dirty && (
            <span className="hidden md:inline-block text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              Unsaved edits
            </span>
          )}
        </div>

        {/* Center/Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Template Switcher */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <Layout className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 hidden sm:block" />
            {['classic', 'modern', 'minimal'].map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => updateResumeSlice({ template: tpl })}
                className={`px-2.5 py-1 rounded-md font-bold capitalize transition ${
                  resumeData.template === tpl
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tpl}
              </button>
            ))}
          </div>

          {/* Accent Color Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              title="Customize Hex Accent Color"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/10"
                style={{ backgroundColor: resumeData.accent_color || '#2563EB' }}
              />
              <Palette className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden xl:inline">Accent</span>
            </button>

            {paletteOpen && (
              <div className="absolute right-0 mt-2 p-3 bg-white rounded-xl shadow-xl border border-slate-200 z-40 w-56 space-y-2.5">
                <p className="text-[11px] font-bold text-slate-600">Theme Accent Color</p>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => {
                        updateResumeSlice({ accent_color: sw.hex });
                        setPaletteOpen(false);
                      }}
                      className="w-6 h-6 rounded-full flex items-center justify-center border border-black/10 transition hover:scale-110"
                      style={{ backgroundColor: sw.hex }}
                      title={sw.name}
                    >
                      {resumeData.accent_color === sw.hex && (
                        <Check className="w-3.5 h-3.5 text-white" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                  <input
                    type="color"
                    value={resumeData.accent_color || '#2563EB'}
                    onChange={(e) => updateResumeSlice({ accent_color: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border-0 p-0"
                  />
                  <span className="text-xs font-mono text-slate-600 uppercase">
                    {resumeData.accent_color}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Live ATS Score Pill */}
          <button
            type="button"
            onClick={() => setActiveTab('ats')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition ${
              ats.overallScore >= 80
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : ats.overallScore >= 70
                ? 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
            title="Open ATS Compatibility & Job Description Analyzer"
          >
            <Target className="w-3.5 h-3.5" />
            ATS {ats.overallScore}%
          </button>

          {/* Public Share Toggle */}
          <button
            type="button"
            onClick={handleTogglePublic}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              resumeData.public
                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Toggle Public Recruiter Share URL"
          >
            {resumeData.public ? (
              <>
                <Globe className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Public</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Private</span>
              </>
            )}
          </button>

          {resumeData.public && (
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 transition"
              title="Copy Public Share URL (/view/:resumeId)"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}

          {/* Save Button */}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save
          </button>

          {/* Export Vector PDF */}
          <button
            type="button"
            onClick={handlePrintPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
            title="Generate 100% selectable ATS vector PDF via Skia print compositor"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
        </div>
      </header>

      {/* Split-Screen Workspace with Independent Internal Scroll Containers (Section 5.6.1) */}
      <div className="flex-1 grid lg:grid-cols-12 overflow-hidden print-shell">
        {/* Left Viewport: 6 Guided Tabs + ATS Analyzer */}
        <aside className="no-print lg:col-span-5 xl:col-span-5 bg-white border-r border-slate-200 flex flex-col overflow-hidden">
          {/* Stepper Tabs */}
          <nav className="flex items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200 overflow-x-auto shrink-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                    isActive
                      ? tab.id === 'ats'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Scrollable Form Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === 'personal' && (
              <PersonalInfoForm
                data={resumeData.personal_info}
                onChange={(personal_info) => updateResumeSlice({ personal_info })}
                removeBackground={removeBackground}
                setRemoveBackground={setRemoveBackground}
                rawPortraitFile={rawPortraitFile}
                onSelectPortraitFile={(raw, processed) => {
                  setRawPortraitFile(raw);
                  setProcessedPortraitFile(processed);
                }}
              />
            )}

            {activeTab === 'summary' && (
              <ProfessionalSummaryForm
                value={resumeData.professional_summary}
                onChange={(professional_summary) =>
                  updateResumeSlice({ professional_summary })
                }
              />
            )}

            {activeTab === 'experience' && (
              <ExperienceForm
                items={resumeData.experience}
                onChange={(experience) => updateResumeSlice({ experience })}
              />
            )}

            {activeTab === 'education' && (
              <EducationForm
                items={resumeData.education}
                onChange={(education) => updateResumeSlice({ education })}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectForm
                items={resumeData.project}
                onChange={(project) => updateResumeSlice({ project })}
              />
            )}

            {activeTab === 'skills' && (
              <SkillsForm
                skills={resumeData.skills}
                onChange={(skills) => updateResumeSlice({ skills })}
              />
            )}

            {activeTab === 'ats' && (
              <ATSAnalyzerPanel
                resumeData={resumeData}
                onAddSkill={(newSkill) => {
                  const current = resumeData.skills || [];
                  if (!current.some((s) => s.toLowerCase() === newSkill.toLowerCase())) {
                    updateResumeSlice({ skills: [...current, newSkill] });
                  }
                }}
              />
            )}
          </div>

          {/* Bottom Stepper Footer */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
            <button
              type="button"
              disabled={currentTabIndex <= 0}
              onClick={() => setActiveTab(TABS[currentTabIndex - 1].id)}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Section
            </button>

            <span className="text-[11px] font-semibold text-slate-400">
              Step {currentTabIndex + 1} of {TABS.length}
            </span>

            <button
              type="button"
              disabled={currentTabIndex >= TABS.length - 1}
              onClick={() => setActiveTab(TABS[currentTabIndex + 1].id)}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:opacity-40"
            >
              Next Section
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Right Viewport: Real-Time 60fps A4 Live Canvas */}
        <main className="lg:col-span-7 xl:col-span-7 overflow-y-auto p-4 sm:p-8 bg-slate-200/75 print-shell">
          <ResumePreview data={resumeData} />
        </main>
      </div>
    </div>
  );
};

export default ResumeBuilder;
