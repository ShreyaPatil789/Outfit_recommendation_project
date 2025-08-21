import bcrypt from "bcrypt";

// Hash OTP before storing
export const hashOtp = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
};

// Compare plain OTP with hashed one
export const compareOtp = async (plainOtp, hashedOtp) => {
  return await bcrypt.compare(plainOtp, hashedOtp);
};
