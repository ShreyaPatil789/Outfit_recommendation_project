// src/pages/VerifyOtp.jsx
import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import styles from "./VerifyOtp.module.css";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();
  const formData = JSON.parse(localStorage.getItem("signupForm"));

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        email: formData.email.trim().toLowerCase(),
        otp: String(otp).trim(),
      };
      const res = await api.post("/users/verify-otp", payload);
      if (res?.data?.success) {
        alert("OTP verified. You can now login.");
        localStorage.removeItem("signupForm");
        navigate("/users/login");
      } else {
        alert(res?.data?.message || "OTP verification failed");
      }
    } catch (err) {
      alert(err.response?.data?.message || "OTP verification failed");
    }
  };

  const handleResend = async () => {
    try {
      const email = formData.email.trim().toLowerCase();
      const res = await api.post("/users/send-otp", { email });
      if (res?.data?.success) {
        alert("OTP resent to your email");
      } else {
        alert(res?.data?.message || "Failed to resend OTP");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to resend OTP");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.otpCard}>
        <h2>Verify OTP</h2>
        <form onSubmit={handleVerify} style={{width:'100%'}}>
          <input
            type="text"
            className={styles.otpInput}
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <button type="submit" className={styles.verifyBtn}>Verify OTP</button>
        </form>
        <div className={styles.resend} onClick={handleResend}>Resend OTP</div>
      </div>
    </div>
  );
};

export default VerifyOtp;
