// src/pages/Login.jsx
import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = e => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/users/signin", formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("email", formData.email);
      alert("Login successful");
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <h1>Welcome Back!</h1>
        <p>Log in to unlock your personalized fashion dashboard and latest trends.</p>
        <svg className={styles.abstractArt} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="60" r="50" fill="#fda085" opacity="0.15" />
          <rect x="110" y="40" width="60" height="60" rx="18" fill="#fff" opacity="0.13" />
          <polygon points="120,120 180,160 140,180" fill="#f6d365" opacity="0.18" />
          <polyline points="30,170 80,130 120,170" stroke="#fff" strokeWidth="3" fill="none" opacity="0.7" />
        </svg>
      </div>
      <div className={styles.rightSection}>
        <form className={styles.loginForm} onSubmit={handleLogin}>
          <input type="email" name="email" placeholder="Email Address" required onChange={handleChange} />
          <input type="password" name="password" placeholder="Password" required onChange={handleChange} />
          <div className={styles.forgot}>
            <a href="#" style={{color:'#fda085',textDecoration:'underline'}} onClick={() => navigate("/users/forgot-password")}>Forgot password?</a>
          </div>
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
