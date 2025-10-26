import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  isVerified: { type: Boolean, default: false },
  password: { type: String, },
  preferences: {
    skinTone: String,
    bodyType: String,
    bodySize: String,
    gender: String,
    favoriteColors: [String],
    occasions: [String]
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);