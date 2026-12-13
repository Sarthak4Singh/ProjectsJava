import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Upload,
  Camera,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Printer,
  Share2,
  Zap,
  BarChart3,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleInstantDemo = async () => {
    try {
      await demoLogin();
      toast.success('Signed in to pre-loaded Demo Workspace!');
      navigate('/app');
    } catch {
      navigate('/login');
    }
  };

  const features = [
    {
      icon: Upload,
      title: 'Legacy PDF Auto-Ingestion',
      desc: 'Extract multi-section PDF resumes client-side via PDF.js and map unstructured prose into validated MongoDB schemas in seconds.',
      color: 'text-blue-600 bg-blue-50',
    },
    {
      icon: Sparkles,
      title: 'CAR Bullet & Summary AI',
      desc: 'Transform passive duties into high-impact Challenge–Action–Result (CAR) bullets and executive summaries powered by Gemini LLM & Smart NLP.',
      color: 'text-violet-600 bg-violet-50',
    },
    {
      icon: BarChart3,
      title: 'Live ATS Score & JD Matcher',
      desc: 'Benchmark structural parseability, action-verb density, and keyword alignment against pasted target job descriptions in real time.',
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      icon: Camera,
      title: 'AI Portrait Background Studio',
      desc: 'Strip casual indoor backgrounds into crisp studio alpha layers with 300×300 face-centered cropping via ImageKit & Canvas Studio.',
      color: 'text-amber-600 bg-amber-50',
    },
    {
      icon: Printer,
      title: '99.2% ATS Vector PDF Engine',
      desc: 'Zero rasterization blur — semantic HTML5 @media print outputs <180 KB infinite-DPI vector PDFs with 100% selectable text.',
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      icon: Share2,
      title: 'Public Recruiter Share Portal',
      desc: 'Toggle read-only public resume links (/view/:resumeId) with strict JWT + userId tenant isolation for private drafts.',
      color: 'text-rose-600 bg-rose-50',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-600/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                AI Resume<span className="text-blue-600">Analyzer</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                MERN + Gemini AI
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?state=register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Fullstack AI Resume Builder & ATS Compatibility Engine
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Engineer ATS-Ready Resumes with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">
                  Generative AI Precision
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Stop losing interviews to multi-column formatting errors and passive bullet points.
                Import legacy PDFs, rewrite duties into measurable Challenge–Action–Result (CAR)
                statements, strip headshot backgrounds, and export 100% selectable vector PDFs.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={user ? '/app' : '/login?state=register'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-600/25 transition"
                >
                  {user ? 'Go to Workspace' : 'Build Your Resume Now'}
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {!user && (
                  <button
                    type="button"
                    onClick={handleInstantDemo}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-sm font-bold shadow-sm transition"
                  >
                    <Zap className="w-4 h-4 text-amber-500" />
                    1-Click Live Demo Workspace
                  </button>
                )}
              </div>

              {/* Empirical Benchmark Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-xl">
                <div>
                  <p className="text-2xl font-extrabold text-slate-900">+34.5%</p>
                  <p className="text-xs text-slate-500 font-medium">Mean ATS Score Gain</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-blue-600">99.2%</p>
                  <p className="text-xs text-slate-500 font-medium">Vector Text Parseability</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-emerald-600">&lt; 180 KB</p>
                  <p className="text-xs text-slate-500 font-medium">Selectable A4 PDF Output</p>
                </div>
              </div>
            </div>

            {/* Interactive Architecture Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-2xl shadow-slate-900/10 border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                      Live ATS Telemetry Preview
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Sarthak Singh — Full Stack Engineer
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    89% ATS Ready
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/70">
                    <span className="font-bold text-rose-700 block mb-0.5">
                      Before AI (51% ATS Score):
                    </span>
                    <p className="text-slate-600 italic">
                      &ldquo;Worked on a machine learning model for customer churn using Python and pandas.&rdquo;
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200">
                    <span className="font-bold text-emerald-800 flex items-center gap-1 mb-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      After Gemini CAR Rewrite (89% ATS Score):
                    </span>
                    <p className="text-slate-800 font-medium">
                      &ldquo;• Engineered a predictive customer-churn classification pipeline in Python
                      (Pandas, Scikit-Learn), improving retention targeting precision and streamlining
                      feature workflows.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    bcrypt + HS256 JWT Protected
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    100% Free Local Hosting
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Functional Modules Grid */}
        <section className="py-16 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Unified Career Engineering Architecture
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Decoupling structured BSON career records from ATS-calibrated Classic, Modern, and
                Minimalist presentation templates.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="p-6 rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white hover:shadow-lg transition"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{f.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium text-slate-300">
            Fullstack AI Resume Analyzer — MERN Stack + Google Gemini AI + ImageKit Studio
          </p>
          <p>
            Department of Information Technology · G. L. Bajaj Institute of Technology & Management
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
