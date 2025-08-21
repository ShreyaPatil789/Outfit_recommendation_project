import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String, // This will store the hashed OTP
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  }
}, {
  timestamps: true // adds createdAt and updatedAt fields automatically
});

// TTL index: automatically removes documents when expiresAt is in the past
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Otp", otpSchema);
