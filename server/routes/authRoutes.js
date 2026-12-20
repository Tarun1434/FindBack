import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { protect, requireDatabase } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validateMiddleware.js';
import { registerValidation, loginValidation } from '../validators/authValidator.js';

const router = express.Router();

router.post(
  '/register',
  requireDatabase,
  registerValidation,
  handleValidationErrors,
  registerUser
);

router.post(
  '/login',
  requireDatabase,
  loginValidation,
  handleValidationErrors,
  loginUser
);

router.get('/me', protect, getMe);

export default router;
