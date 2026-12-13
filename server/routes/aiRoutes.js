import express from 'express';
import {
  enhanceProSumController,
  enhanceJobDescController,
  uploadResumeController,
  analyzeATSController,
} from '../controllers/aiController.js';
import { protect } from '../middlewares/authMiddleware.js';

const aiRouter = express.Router();

aiRouter.post('/enhance-pro-sum', protect, enhanceProSumController);
aiRouter.post('/enhance-job-desc', protect, enhanceJobDescController);
aiRouter.post('/upload-resume', protect, uploadResumeController);
aiRouter.post('/analyze-ats', protect, analyzeATSController);

export default aiRouter;
