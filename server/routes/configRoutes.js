import express from 'express';
import {
  getSystemStatus,
  updateLocalApiKeys,
} from '../controllers/configController.js';
import { protect } from '../middlewares/authMiddleware.js';

const configRouter = express.Router();

configRouter.get('/status', getSystemStatus);
configRouter.post('/keys', protect, updateLocalApiKeys);

export default configRouter;
