import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { seedDemoDataIfEmpty } from './services/dataStore.js';
import userRouter from './routes/userRoutes.js';
import resumeRouter from './routes/resumeRoutes.js';
import aiRouter from './routes/aiRoutes.js';
import configRouter from './routes/configRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Section 4.3.1: explicit CORS origin whitelist. Override with CORS_ORIGINS
// (comma-separated) in server/.env, e.g. to allow a LAN IP.
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,http://localhost:5000,http://127.0.0.1:5000'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Same-origin / proxied / server-to-server requests carry no Origin header.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      // Unlisted origins simply receive no CORS headers (browser blocks them).
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Handle JSON payload > 10 MB or malformed JSON cleanly per Table 3.4
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      message: 'Request payload exceeds 10 MB maximum limit.',
    });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Malformed JSON request payload.',
    });
  }
  next(err);
});

// Static local portrait uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health probe
app.get('/api/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'Fullstack AI Resume Analyzer API' });
});

// Mount core REST routers
app.use('/api/users', userRouter);
app.use('/api/resumes', resumeRouter);
app.use('/api/ai', aiRouter);
app.use('/api/config', configRouter);

// Serve compiled React SPA if client/dist exists (for single-port local production mode)
const clientDistPath = path.resolve(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const startServer = async () => {
  await connectDB();
  await seedDemoDataIfEmpty();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n============================================================`);
    console.log(`  Fullstack AI Resume Analyzer — Backend API Running`);
    console.log(`  Local API URL : http://localhost:${PORT}/api/health`);
    console.log(`============================================================\n`);
  });
};

startServer();
