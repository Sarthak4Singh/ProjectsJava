import jwt from 'jsonwebtoken';
import { isValidObjectId } from '../config/db.js';

export const signToken = (userId) => {
  const secret =
    process.env.JWT_SECRET || 'glbitm_fullstack_ai_resume_analyzer_256bit_secret_2026';
  return jwt.sign({ userId: String(userId) }, secret, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
};

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    let token = '';

    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (authHeader.trim()) {
      token = authHeader.trim();
    }

    if (!token) {
      return res.status(401).json({
        message: 'Unauthorized: Missing Bearer authentication token.',
      });
    }

    const secret =
      process.env.JWT_SECRET || 'glbitm_fullstack_ai_resume_analyzer_256bit_secret_2026';
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });

    if (!decoded || !decoded.userId || !isValidObjectId(String(decoded.userId))) {
      return res.status(401).json({
        message: 'Unauthorized: Invalid token payload.',
      });
    }

    req.userId = String(decoded.userId);
    next();
  } catch (err) {
    return res.status(401).json({
      message: 'Unauthorized: Invalid or expired authentication token.',
    });
  }
};
