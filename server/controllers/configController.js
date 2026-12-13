import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbState } from '../config/db.js';
import { isGeminiConfigured } from '../services/aiService.js';
import { isImageKitConfigured } from '../services/imageService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.join(__dirname, '..', '.env');

export const getSystemStatus = (_req, res) => {
  return res.status(200).json({
    status: 'online',
    database: {
      mode: dbState.mode,
      label:
        dbState.mode === 'mongodb'
          ? 'MongoDB Connected (Mongoose ODM)'
          : 'Local Persistent JSON DB (Zero-Config Mode)',
    },
    ai: {
      geminiConfigured: isGeminiConfigured(),
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      label: isGeminiConfigured()
        ? `Google Gemini Cloud (${process.env.GEMINI_MODEL || 'gemini-2.5-flash'})`
        : 'Built-in Local Smart NLP & CAR Engine (Offline-Ready)',
    },
    media: {
      imagekitConfigured: isImageKitConfigured(),
      label: isImageKitConfigured()
        ? 'ImageKit Cloud CDN (e-bgremove + fo-face)'
        : 'Local Portrait Studio (Canvas Segmentation + Crop)',
    },
  });
};

export const updateLocalApiKeys = (req, res) => {
  try {
    const {
      geminiApiKey,
      geminiModel,
      imagekitPublicKey,
      imagekitPrivateKey,
      imagekitUrlEndpoint,
    } = req.body || {};

    if (typeof geminiApiKey === 'string') {
      process.env.GEMINI_API_KEY = geminiApiKey.trim();
    }
    if (typeof geminiModel === 'string' && geminiModel.trim()) {
      process.env.GEMINI_MODEL = geminiModel.trim();
    }
    if (typeof imagekitPublicKey === 'string') {
      process.env.IMAGEKIT_PUBLIC_KEY = imagekitPublicKey.trim();
    }
    if (typeof imagekitPrivateKey === 'string') {
      process.env.IMAGEKIT_PRIVATE_KEY = imagekitPrivateKey.trim();
    }
    if (typeof imagekitUrlEndpoint === 'string') {
      process.env.IMAGEKIT_URL_ENDPOINT = imagekitUrlEndpoint.trim();
    }

    // Persist into local server/.env for convenience
    const envLines = [
      `PORT=${process.env.PORT || 5000}`,
      `JWT_SECRET=${process.env.JWT_SECRET || 'glbitm_fullstack_ai_resume_analyzer_256bit_secret_2026'}`,
      `MONGODB_URI=${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-resume-analyzer'}`,
      `GEMINI_API_KEY=${process.env.GEMINI_API_KEY || ''}`,
      `GEMINI_MODEL=${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}`,
      `GEMINI_BASE_URL=${process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/'}`,
      `IMAGEKIT_PUBLIC_KEY=${process.env.IMAGEKIT_PUBLIC_KEY || ''}`,
      `IMAGEKIT_PRIVATE_KEY=${process.env.IMAGEKIT_PRIVATE_KEY || ''}`,
      `IMAGEKIT_URL_ENDPOINT=${process.env.IMAGEKIT_URL_ENDPOINT || ''}`,
      '',
    ];
    fs.writeFileSync(ENV_PATH, envLines.join('\n'), 'utf-8');

    return getSystemStatus(req, res);
  } catch (err) {
    console.error('[Config] Update keys error:', err);
    return res.status(500).json({ message: 'Failed to update local configuration.' });
  }
};
