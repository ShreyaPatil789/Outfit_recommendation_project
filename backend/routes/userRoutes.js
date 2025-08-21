import express from 'express';
import { sendOTP,
  verifyOTP,
  signup,
  signin,
  forgotPassword,
  resetPassword, submitPreferences } from '../controllers/userController.js';
const router = express.Router();

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/signup', signup);
router.post('/signin', signin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/preferences', submitPreferences);

export default router;