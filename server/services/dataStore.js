import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import { dbState, generateObjectId, isValidObjectId } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'local-db.json');

const DEFAULT_RESUME_FIELDS = {
  title: 'Untitled Resume',
  public: false,
  template: 'classic',
  accent_color: '#3B82F6',
  professional_summary: '',
  skills: [],
  personal_info: {
    image: '',
    full_name: '',
    profession: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    website: '',
  },
  experience: [],
  project: [],
  education: [],
};

function normalizeResumePayload(input = {}) {
  const validTemplates = ['classic', 'modern', 'minimal'];
  const template = validTemplates.includes(input.template) ? input.template : 'classic';

  const personal_info = {
    ...DEFAULT_RESUME_FIELDS.personal_info,
    ...(input.personal_info || {}),
  };

  const experience = Array.isArray(input.experience)
    ? input.experience.map((exp) => ({
        _id: exp._id && isValidObjectId(String(exp._id)) ? String(exp._id) : generateObjectId(),
        company: String(exp.company || ''),
        position: String(exp.position || ''),
        start_date: String(exp.start_date || exp.start || ''),
        end_date: String(exp.end_date || exp.end || ''),
        description: String(exp.description || exp.desc || ''),
        is_current: Boolean(exp.is_current),
      }))
    : [];

  const project = Array.isArray(input.project)
    ? input.project.map((proj) => ({
        _id: proj._id && isValidObjectId(String(proj._id)) ? String(proj._id) : generateObjectId(),
        name: String(proj.name || ''),
        type: String(proj.type || ''),
        link: String(proj.link || ''),
        description: String(proj.description || ''),
      }))
    : [];

  const education = Array.isArray(input.education)
    ? input.education.map((edu) => ({
        _id: edu._id && isValidObjectId(String(edu._id)) ? String(edu._id) : generateObjectId(),
        institution: String(edu.institution || ''),
        degree: String(edu.degree || ''),
        field: String(edu.field || ''),
        graduation_date: String(edu.graduation_date || edu.grad_date || ''),
        gpa: String(edu.gpa || ''),
      }))
    : [];

  const skills = Array.isArray(input.skills)
    ? input.skills.map((s) => String(s).trim()).filter(Boolean)
    : [];

  return {
    title: String(input.title || 'Untitled Resume').trim() || 'Untitled Resume',
    public: Boolean(input.public),
    template,
    accent_color: String(input.accent_color || '#3B82F6'),
    professional_summary: String(input.professional_summary || ''),
    skills,
    personal_info,
    experience,
    project,
    education,
  };
}

function readLocalDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = { users: [], resumes: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    return { users: [], resumes: [] };
  }
}

function writeLocalDB(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const seedDemoDataIfEmpty = async () => {
  const demoEmail = 'demo@glbitm.ac.in';
  const existing = await findUserByEmail(demoEmail);
  if (existing) return;

  const hashedPassword = await bcrypt.hash('Demo@1234', 10);
  const demoUser = await createUserRecord({
    name: 'Sarthak Singh',
    email: demoEmail,
    password: hashedPassword,
  });

  const sampleResumes = [
    {
      title: 'Full Stack Software Engineer — MERN & Cloud',
      public: true,
      template: 'modern',
      accent_color: '#2563EB',
      professional_summary:
        'Results-driven Information Technology undergraduate and Full Stack Engineer specializing in React.js, Node.js, Express.js, and MongoDB. Proven track record of architecting AI-integrated SaaS applications, optimizing RESTful API latencies under 55 ms, and deploying fault-tolerant microservices behind Nginx and PM2.',
      skills: [
        'JavaScript (ES6+)',
        'TypeScript',
        'React.js 18',
        'Node.js',
        'Express.js',
        'MongoDB & Mongoose',
        'Tailwind CSS',
        'RESTful APIs',
        'Google Gemini LLM API',
        'JWT & OAuth2',
        'Docker & Nginx',
        'Git & GitHub Actions',
      ],
      personal_info: {
        image: '',
        full_name: 'Sarthak Singh',
        profession: 'Full Stack Software Engineer',
        email: 'sarthak.singh@glbitm.ac.in',
        phone: '+91 98765 43210',
        location: 'Greater Noida, Uttar Pradesh',
        linkedin: 'linkedin.com/in/sarthak-singh-it',
        website: 'github.com/sarthaksingh-dev',
      },
      experience: [
        {
          company: 'TechNova Cloud Solutions',
          position: 'Full Stack Developer Intern',
          start_date: '2026-05',
          end_date: '2026-08',
          is_current: false,
          description:
            '• Architected modular React 18 and Express.js dashboard workflows serving 1,200+ active enterprise users, cutting median API response times by 42%.\n• Engineered JWT RBAC authentication guards and indexed MongoDB aggregation pipelines, maintaining 99.9% uptime under burst traffic.\n• Automated CI/CD build verification pipelines using GitHub Actions and Vite bundle code-splitting, reducing initial client payload size by 36%.',
        },
        {
          company: 'GLBITM Coding & Innovation Society',
          position: 'Technical Lead — Web Systems',
          start_date: '2025-08',
          end_date: 'Present',
          is_current: true,
          description:
            '• Spearheaded technical mentorship for 85+ student developers across full-stack MERN engineering, system design, and OWASP REST security best practices.\n• Orchestrated live hackathon evaluation portal handling 300+ concurrent project submissions with zero downtime.',
        },
      ],
      project: [
        {
          name: 'Fullstack AI Resume Analyzer',
          type: 'MERN Stack + Google Gemini AI + ImageKit',
          link: 'github.com/sarthaksingh-dev/ai-resume-analyzer',
          description:
            'Engineered a cloud-native AI resume builder and ATS compatibility analyzer featuring client-side PDF ingestion, CAR bullet optimization via Gemini LLM, real-time U2-Net portrait background removal, and selectable vector PDF export.',
        },
        {
          name: 'ApnaSamaan Hyperlocal Marketplace',
          type: 'React.js, Node.js, MongoDB, Socket.io',
          link: 'github.com/sarthaksingh-dev/apnasamaan',
          description:
            'Built a real-time campus and hyperlocal commerce platform with geospatial inventory search, JWT session management, and instant seller messaging.',
        },
      ],
      education: [
        {
          institution: 'G. L. Bajaj Institute of Technology & Management, Greater Noida',
          degree: 'Bachelor of Technology (B.Tech)',
          field: 'Information Technology',
          graduation_date: '2027-06',
          gpa: '8.74 / 10.0',
        },
      ],
    },
    {
      title: 'Data Science & AI Engineering Profile',
      public: false,
      template: 'classic',
      accent_color: '#0F766E',
      professional_summary:
        'Analytical Data Science and Machine Learning enthusiast skilled in Python, Scikit-Learn, PyTorch, and Transformer NLP pipelines. Experienced in building predictive classification models, semantic embedding search engines, and end-to-end automated data pipelines.',
      skills: [
        'Python',
        'Pandas & NumPy',
        'Scikit-Learn',
        'PyTorch',
        'Sentence-BERT',
        'SQL & MongoDB',
        'FastAPI',
        'Prompt Engineering',
        'Data Visualization',
      ],
      personal_info: {
        image: '',
        full_name: 'Rahul Kumar',
        profession: 'Data Science & AI Engineer',
        email: 'rahul.kumar@glbitm.ac.in',
        phone: '+91 98112 34567',
        location: 'Greater Noida, Uttar Pradesh',
        linkedin: 'linkedin.com/in/rahul-kumar-ai',
        website: 'github.com/rahulkumar-ml',
      },
      experience: [
        {
          company: 'DataPulse Analytics Lab',
          position: 'Machine Learning Research Intern',
          start_date: '2026-06',
          end_date: '2026-09',
          is_current: false,
          description:
            'Worked on a machine learning model for customer churn using Python and pandas. Helped clean datasets and improved accuracy for the retention team.',
        },
      ],
      project: [
        {
          name: 'Semantic ATS Resume-Job Matcher',
          type: 'NLP / Sentence-BERT / Python',
          link: 'github.com/rahulkumar-ml/ats-matcher',
          description:
            'Evaluated 50 multi-domain resumes using TF-IDF and SBERT cosine similarity to benchmark action-verb density and structural parseability.',
        },
      ],
      education: [
        {
          institution: 'G. L. Bajaj Institute of Technology & Management, Greater Noida',
          degree: 'Bachelor of Technology (B.Tech)',
          field: 'Information Technology',
          graduation_date: '2027-06',
          gpa: '8.62 / 10.0',
        },
      ],
    },
  ];

  for (const sample of sampleResumes) {
    await createResumeRecord(demoUser._id, sample);
  }
  console.log(`[Seed] Created Demo Account (${demoEmail} / Demo@1234) with 2 sample resumes.`);
};

// ---------------- USER OPERATIONS ----------------

export const findUserByEmail = async (email) => {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;

  if (dbState.mode === 'mongodb') {
    const u = await User.findOne({ email: normalized }).lean();
    return u ? { ...u, _id: String(u._id) } : null;
  }

  const db = readLocalDB();
  return db.users.find((u) => u.email === normalized) || null;
};

export const findUserById = async (userId) => {
  if (!isValidObjectId(userId)) return null;

  if (dbState.mode === 'mongodb') {
    const u = await User.findById(userId).select('-password').lean();
    return u ? { ...u, _id: String(u._id) } : null;
  }

  const db = readLocalDB();
  const user = db.users.find((u) => u._id === userId);
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
};

export const createUserRecord = async ({ name, email, password }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const trimmedName = String(name).trim();

  if (dbState.mode === 'mongodb') {
    const created = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
    });
    const obj = created.toObject();
    delete obj.password;
    return { ...obj, _id: String(obj._id) };
  }

  const db = readLocalDB();
  const now = new Date().toISOString();
  const newUser = {
    _id: generateObjectId(),
    name: trimmedName,
    email: normalizedEmail,
    password,
    createdAt: now,
    updatedAt: now,
  };
  db.users.push(newUser);
  writeLocalDB(db);
  const { password: _, ...safeUser } = newUser;
  return safeUser;
};

// ---------------- RESUME OPERATIONS ----------------

export const listResumesByUser = async (userId) => {
  if (!isValidObjectId(userId)) return [];

  if (dbState.mode === 'mongodb') {
    const docs = await Resume.find({ userId }).sort({ updatedAt: -1 }).lean();
    return docs.map((d) => ({ ...d, _id: String(d._id), userId: String(d.userId) }));
  }

  const db = readLocalDB();
  return db.resumes
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
};

export const createResumeRecord = async (userId, payload = {}) => {
  const normalized = normalizeResumePayload(payload);

  if (dbState.mode === 'mongodb') {
    const created = await Resume.create({
      userId,
      ...normalized,
    });
    const obj = created.toObject();
    return { ...obj, _id: String(obj._id), userId: String(obj.userId) };
  }

  const db = readLocalDB();
  const now = new Date().toISOString();
  const newResume = {
    _id: generateObjectId(),
    userId,
    ...normalized,
    createdAt: now,
    updatedAt: now,
  };
  db.resumes.push(newResume);
  writeLocalDB(db);
  return newResume;
};

export const getResumeByOwner = async (resumeId, userId) => {
  if (!isValidObjectId(resumeId) || !isValidObjectId(userId)) return null;

  if (dbState.mode === 'mongodb') {
    const doc = await Resume.findOne({ _id: resumeId, userId }).lean();
    return doc ? { ...doc, _id: String(doc._id), userId: String(doc.userId) } : null;
  }

  const db = readLocalDB();
  return db.resumes.find((r) => r._id === resumeId && r.userId === userId) || null;
};

export const getPublicResumeById = async (resumeId) => {
  if (!isValidObjectId(resumeId)) return null;

  if (dbState.mode === 'mongodb') {
    const doc = await Resume.findOne({ _id: resumeId, public: true }).lean();
    return doc ? { ...doc, _id: String(doc._id), userId: String(doc.userId) } : null;
  }

  const db = readLocalDB();
  return db.resumes.find((r) => r._id === resumeId && r.public === true) || null;
};

export const updateResumeByOwner = async (resumeId, userId, updates = {}) => {
  if (!isValidObjectId(resumeId) || !isValidObjectId(userId)) return null;

  const existing = await getResumeByOwner(resumeId, userId);
  if (!existing) return null;

  const merged = normalizeResumePayload({
    ...existing,
    ...updates,
    personal_info: {
      ...(existing.personal_info || {}),
      ...(updates.personal_info || {}),
    },
  });

  if (dbState.mode === 'mongodb') {
    const updated = await Resume.findOneAndUpdate(
      { _id: resumeId, userId },
      { $set: merged },
      { new: true }
    ).lean();
    return updated
      ? { ...updated, _id: String(updated._id), userId: String(updated.userId) }
      : null;
  }

  const db = readLocalDB();
  const idx = db.resumes.findIndex((r) => r._id === resumeId && r.userId === userId);
  if (idx === -1) return null;

  const updatedDoc = {
    ...db.resumes[idx],
    ...merged,
    updatedAt: new Date().toISOString(),
  };
  db.resumes[idx] = updatedDoc;
  writeLocalDB(db);
  return updatedDoc;
};

export const deleteResumeByOwner = async (resumeId, userId) => {
  if (!isValidObjectId(resumeId) || !isValidObjectId(userId)) return false;

  if (dbState.mode === 'mongodb') {
    const deleted = await Resume.findOneAndDelete({ _id: resumeId, userId });
    return Boolean(deleted);
  }

  const db = readLocalDB();
  const initialLen = db.resumes.length;
  db.resumes = db.resumes.filter((r) => !(r._id === resumeId && r.userId === userId));
  if (db.resumes.length === initialLen) return false;
  writeLocalDB(db);
  return true;
};
