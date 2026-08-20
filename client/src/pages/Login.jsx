import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { login, register, forgotPassword, resetPassword } from "../services/api";
import loginBg from "../assets/darkmode1background.png"; 
import logo from "../assets/logo.png";
import "./Login.css";

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "", token: "" });
  const [status, setStatus] = useState("idle"); 
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [savedEmails, setSavedEmails] = useState([]);

  React.useEffect(() => {
    const emails = JSON.parse(localStorage.getItem('tripgenie-emails') || '[]');
    setSavedEmails(emails);
  }, []);

  const saveEmailToLocal = (email) => {
    const emails = JSON.parse(localStorage.getItem('tripgenie-emails') || '[]');
    if (!emails.includes(email)) {
      const updated = [email, ...emails];
      localStorage.setItem('tripgenie-emails', JSON.stringify(updated));
      setSavedEmails(updated);
    }
  };
  
  // viewMode: "login", "signup", "forgot", "reset"
  const [viewMode, setViewMode] = useState("login");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const submitAuth = async (event) => {
    event.preventDefault();
    setFeedbackMsg("");
    setStatus("idle");

    if (viewMode === "signup") {
      if (form.password !== form.confirmPassword) {
        setStatus("error");
        setFeedbackMsg("Passwords do not match.");
        return;
      }
      if (form.password.length < 6) {
        setStatus("error");
        setFeedbackMsg("Password must be at least 6 characters long.");
        return;
      }
    }

    if (viewMode === "reset") {
      if (form.password !== form.confirmPassword) {
        setStatus("error");
        setFeedbackMsg("Passwords do not match.");
        return;
      }
    }

    setStatus("loading");
    try {
      if (viewMode === "login") {
        const response = await login({ email: form.email, password: form.password, rememberMe });
        saveEmailToLocal(form.email);
        onLogin(response.data);
        navigate("/", { replace: true });
      } else if (viewMode === "signup") {
        await register({ email: form.email, password: form.password, name: form.fullName });
        saveEmailToLocal(form.email);
        setViewMode("login");
        setStatus("success");
        setFeedbackMsg("Registration successful! Please check your email to verify your account, then log in.");
        setForm({ ...form, password: "", confirmPassword: "" });
      } else if (viewMode === "forgot") {
        const res = await forgotPassword({ email: form.email });
        setViewMode("reset");
        setStatus("success");
        setFeedbackMsg(res.data.message || "Reset token sent to your email.");
      } else if (viewMode === "reset") {
        const res = await resetPassword({ email: form.email, token: form.token, newPassword: form.password });
        setViewMode("login");
        setStatus("success");
        setFeedbackMsg(res.data.message || "Password reset successful! Please log in.");
        setForm({ ...form, password: "", confirmPassword: "", token: "" });
      }
    } catch (err) {
      console.error("Auth Error", err);
      setStatus("error");
      const errMsg = err.response?.data?.error || "Authentication failed. Please try again.";
      setFeedbackMsg(errMsg);
    }
  };

  const handleSocialLogin = async (provider) => {
    setStatus("error");
    setFeedbackMsg(`${provider} login is not implemented securely yet.`);
  };

  const changeView = (mode) => {
    setViewMode(mode);
    setFeedbackMsg("");
    setStatus("idle");
    setForm({ ...form, password: "", confirmPassword: "", token: "" });
  };

  return (
    <main className="split-login-container">
      <section className="login-visuals" style={{ backgroundImage: `url(${loginBg})` }}>
        <div className="visuals-overlay">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="visuals-content"
          >
          </motion.div>
        </div>
      </section>

      <section className="login-form-side">
        <motion.div 
          className="login-form-wrapper"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="brand-header">
            <img src={logo} alt="TripGenie Logo" className="brand-logo" />
            <h2 className="brand-name">TripGenie</h2>
          </div>

          {(viewMode === "login" || viewMode === "signup") && (
            <div className="auth-toggle">
              <button type="button" className={`toggle-btn ${viewMode === 'login' ? 'active' : ''}`} onClick={() => changeView("login")}>Log In</button>
              <button type="button" className={`toggle-btn ${viewMode === 'signup' ? 'active' : ''}`} onClick={() => changeView("signup")}>Sign Up</button>
            </div>
          )}

          <div className="form-header-text">
            <h3 className="form-title">
              {viewMode === "login" ? "Welcome Back" : 
               viewMode === "signup" ? "Create Account" : 
               viewMode === "forgot" ? "Reset Password" : "New Password"}
            </h3>
            <p className="form-subtitle">
              {viewMode === "login" ? "Enter your details to access your account." : 
               viewMode === "signup" ? "Start your journey with us today." : 
               viewMode === "forgot" ? "Enter your email to receive a reset token." : "Enter the token from your email and a new password."}
            </p>
          </div>

          <AnimatePresence>
            {feedbackMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`feedback-msg ${status === 'error' ? 'error' : 'success'}`}
              >
                {feedbackMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={submitAuth} className="split-auth-form">
            <AnimatePresence mode="wait">
              {viewMode === "signup" && (
                <motion.div 
                  key="name-input"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginBottom: 18 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="input-wrapper"
                  style={{ overflow: "hidden" }}
                >
                  <span className="input-icon">👤</span>
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    className="premium-input"
                    value={form.fullName}
                    onChange={e => setForm({...form, fullName: e.target.value})}
                    required
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="input-wrapper">
              <span className="input-icon">✉️</span>
              <input 
                type="email" 
                placeholder="Email Address" 
                className="premium-input"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                list="saved-emails-list"
                required 
              />
              <datalist id="saved-emails-list">
                {savedEmails.map(email => (
                  <option key={email} value={email} />
                ))}
              </datalist>
            </div>

            {viewMode === "reset" && (
              <div className="input-wrapper">
                <span className="input-icon">🔑</span>
                <input 
                  type="text" 
                  placeholder="Reset Token" 
                  className="premium-input"
                  value={form.token}
                  onChange={e => setForm({...form, token: e.target.value})}
                  required 
                />
              </div>
            )}
            
            {(viewMode === "login" || viewMode === "signup" || viewMode === "reset") && (
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder={viewMode === "reset" ? "New Password" : "Password"} 
                  className="premium-input"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  required 
                />
                <span 
                  className="input-icon-right" 
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: "pointer" }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {(viewMode === "signup" || viewMode === "reset") && (
                <motion.div 
                  key="confirm-password-input"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginBottom: 18 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="input-wrapper"
                  style={{ overflow: "hidden" }}
                >
                  <span className="input-icon">🔒</span>
                  <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="Confirm Password" 
                    className="premium-input"
                    value={form.confirmPassword}
                    onChange={e => setForm({...form, confirmPassword: e.target.value})}
                    required
                  />
                  <span 
                    className="input-icon-right" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ cursor: "pointer" }}
                  >
                    {showConfirmPassword ? "🙈" : "👁️"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="form-actions">
              {viewMode === "login" && (
                <>
                  <label className="remember-me">
                    <input 
                      type="checkbox" 
                      checked={rememberMe} 
                      onChange={(e) => setRememberMe(e.target.checked)} 
                    />
                    <span>Remember me</span>
                  </label>
                  <div className="forgot-password" onClick={() => changeView("forgot")}>
                    <span>Forgot Password?</span>
                  </div>
                </>
              )}
              {viewMode === "signup" && (
                <div className="terms-checkbox">
                  <label className="remember-me">
                    <input type="checkbox" required />
                    <span>I agree to the Terms & Privacy Policy</span>
                  </label>
                </div>
              )}
              {(viewMode === "forgot" || viewMode === "reset") && (
                <div className="forgot-password" style={{ textAlign: "center", width: "100%", marginTop: "10px" }} onClick={() => changeView("login")}>
                  <span>Back to Login</span>
                </div>
              )}
            </div>
            
            <button type="submit" className="premium-submit-btn" disabled={status === "loading"}>
              {status === "loading" ? "Processing..." : 
               viewMode === "login" ? "Sign In" : 
               viewMode === "signup" ? "Get Started" : 
               viewMode === "forgot" ? "Send Reset Link" : "Confirm Reset"}
              <span className="btn-arrow">›</span>
            </button>
          </form>

          {(viewMode === "login" || viewMode === "signup") && (
            <>
              <div className="auth-separator">
                <span>OR CONTINUE WITH</span>
              </div>
              <div className="auth-socials-grid">
                <button className="social-btn glass-btn" type="button" onClick={() => handleSocialLogin("Google")}>
                  <span className="icon">G</span> Google
                </button>
                <button className="social-btn glass-btn" type="button" onClick={() => handleSocialLogin("Apple")}>
                  <span className="icon">🍎</span> Apple
                </button>
              </div>
            </>
          )}

        </motion.div>
      </section>
    </main>
  );
};

export default Login;
