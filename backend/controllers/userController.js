import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Otp from "../models/Otp.js";
import RecommendationHistory from "../models/RecommendationHistory.js";
import { hashOtp, compareOtp } from "../utils/hashOtp.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Internal helper: create and send OTP for a given email
const issueAndSendOtp = async (normalizedEmail) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = await hashOtp(otp);

  await Otp.deleteMany({ email: normalizedEmail });
  await Otp.create({
    email: normalizedEmail,
    otp: hashedOtp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 min expiry
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: normalizedEmail,
    subject: 'Signup OTP Verification',
    text: `Your OTP is ${otp}`,
  });
};

// Update Profile (name/contactNumber)
export const updateProfile = async (req, res) => {
  try {
    const { email, name, contactNumber } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (typeof name === 'string') user.name = name;
    if (typeof contactNumber === 'string') user.contactNumber = contactNumber;
    await user.save();
    const { preferences, isVerified, createdAt, updatedAt } = user.toObject();
    return res.status(200).json({ success: true, user: { name: user.name, email: normalizedEmail, contactNumber: user.contactNumber, isVerified, preferences, createdAt, updatedAt } });
  } catch (e) {
    console.error('updateProfile error:', e);
    return res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

// Get Recommendation History for a user
export const getHistory = async (req, res) => {
  try {
    const { email } = req.query;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });
    const items = await RecommendationHistory.find({ email: normalizedEmail }).sort({ createdAt: -1 }).limit(20).lean();
    return res.status(200).json({ success: true, history: items });
  } catch (e) {
    console.error('getHistory error:', e);
    return res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};

// Send OTP
export const sendOTP = async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });

  try {
    await issueAndSendOtp(normalizedEmail);
    return res.status(200).json({ success: true, message: 'OTP sent' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

// Verify OTP
export const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail || !otp) return res.status(400).json({ success: false, message: 'Email and OTP are required' });

  const record = await Otp.findOne({ email: normalizedEmail });
  if (!record) return res.status(400).json({ success: false, message: 'OTP not found' });

  const isValid = await compareOtp(otp, record.otp);
  const isExpired = record.expiresAt.getTime() < Date.now();

  if (!isValid || isExpired) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
  }

  await User.updateOne({ email: normalizedEmail }, { isVerified: true });
  await Otp.deleteMany({ email: normalizedEmail });

  return res.status(200).json({ success: true, message: 'OTP verified' });
};

// Signup
export const signup = async (req, res) => {
  const { name, email, password, contactNumber } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

  const user = await User.findOne({ email: normalizedEmail });
  if (user) return res.status(409).json({ success: false, message: 'User already exists' });

  const newUser = new User({
    name,
    email: normalizedEmail,
    contactNumber,
    password: await bcrypt.hash(password, 10),
    isVerified: false,
  });

  try {
    await newUser.save();
    await issueAndSendOtp(normalizedEmail);
    return res.status(201).json({ success: true, message: 'User registered. OTP sent to email for verification.' });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ success: false, message: 'Failed to register user' });
  }
};

// Signin
export const signin = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (!password || !user?.password) {
    return res.status(400).json({ success: false, message: 'Missing credentials or user password not set.' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return res.status(200).json({ success: true, token, message: 'Login successful' });
};

// Forgot Password - Send OTP
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  try {
    await issueAndSendOtp(normalizedEmail);
    return res.status(200).json({ success: true, message: 'OTP sent' });
  } catch (error) {
    console.error('Error sending forgot-password OTP:', error);
    return res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail || !otp || !newPassword) return res.status(400).json({ success: false, message: 'Email, OTP and newPassword are required' });

  const record = await Otp.findOne({ email: normalizedEmail });
  if (!record) return res.status(400).json({ success: false, message: 'OTP not found' });

  const isValid = await compareOtp(otp, record.otp);
  const isExpired = record.expiresAt.getTime() < Date.now();
  if (!isValid || isExpired) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await User.updateOne({ email: normalizedEmail }, { password: hashedPassword });
  await Otp.deleteMany({ email: normalizedEmail });

  return res.status(200).json({ success: true, message: 'Password reset successful' });
};

// Get Profile
export const getProfile = async (req, res) => {
  try {
    const { email } = req.query;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });
    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const { name, preferences, isVerified, createdAt, updatedAt } = user;
    return res.status(200).json({ success: true, user: { name, email: normalizedEmail, isVerified, preferences, createdAt, updatedAt } });
  } catch (e) {
    console.error('getProfile error:', e);
    return res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

export const submitPreferences = async (req, res) => {
  const { email, preferences } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail) return res.status(400).json({ success: false, message: 'Email is required' });
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.preferences = preferences;
  await user.save();
  return res.status(200).json({ success: true, message: 'Preferences saved' });
};