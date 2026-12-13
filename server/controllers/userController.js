import bcrypt from 'bcryptjs';
import {
  findUserByEmail,
  findUserById,
  createUserRecord,
  listResumesByUser,
} from '../services/dataStore.js';
import { signToken } from '../middlewares/authMiddleware.js';

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email, and password are required.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email address already exists.',
      });
    }

    // 10-round salted bcrypt hashing per Section 4.4 Eq. 4.1
    const hashedPassword = await bcrypt.hash(String(password), 10);
    const createdUser = await createUserRecord({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    const token = signToken(createdUser._id);

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: createdUser,
    });
  } catch (err) {
    console.error('[Auth] Register error:', err);
    return res.status(500).json({
      message: 'Internal server error during registration.',
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const userRecord = await findUserByEmail(email);
    if (!userRecord) {
      return res.status(400).json({
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), userRecord.password);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(userRecord._id);
    const { password: _, ...safeUser } = userRecord;

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: safeUser,
    });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    return res.status(500).json({
      message: 'Internal server error during authentication.',
    });
  }
};

export const getUserData = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const resumes = await listResumesByUser(req.userId);
    return res.status(200).json({ user, resumes });
  } catch (err) {
    console.error('[User] Fetch data error:', err);
    return res.status(500).json({ message: 'Failed to load user workspace data.' });
  }
};

export const getUserResumes = async (req, res) => {
  try {
    const resumes = await listResumesByUser(req.userId);
    return res.status(200).json({ resumes });
  } catch (err) {
    console.error('[User] Fetch resumes error:', err);
    return res.status(500).json({ message: 'Failed to load resumes.' });
  }
};
