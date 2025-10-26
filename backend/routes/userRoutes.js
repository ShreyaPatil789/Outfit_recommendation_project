import express from 'express';
import { sendOTP,
  verifyOTP,
  signup,
  signin,
  forgotPassword,
  resetPassword, submitPreferences, getProfile, updateProfile, getHistory } from '../controllers/userController.js';
import auth from '../middleware/auth.js';
const router = express.Router();

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/signup', signup);
router.post('/signin', signin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/preferences', auth, submitPreferences);
router.get('/profile', auth, getProfile);
router.patch('/profile', auth, updateProfile);
router.get('/history', auth, getHistory);

export default router;