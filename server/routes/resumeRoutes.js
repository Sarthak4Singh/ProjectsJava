import express from 'express';
import {
  createResume,
  getResumeById,
  getPublicResume,
  updateResume,
  deleteResume,
} from '../controllers/resumeController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadAvatar } from '../middlewares/multer.js';

const resumeRouter = express.Router();

resumeRouter.post('/create', protect, createResume);
resumeRouter.put('/update', protect, uploadAvatar, updateResume);
resumeRouter.delete('/delete/:resumeId', protect, deleteResume);
resumeRouter.get('/get/:resumeId', protect, getResumeById);
resumeRouter.get('/public/:resumeId', getPublicResume);

export default resumeRouter;
