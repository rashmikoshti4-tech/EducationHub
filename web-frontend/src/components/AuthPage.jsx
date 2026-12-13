
import { useState } from "react";
import {
  GraduationCap, Mail, Lock, User, Eye, EyeOff,
  ArrowRight, BookOpen, ShieldCheck, Users, ArrowLeft
} from "lucide-react";
import "./AuthPage.css";

export default function AuthPage({ onLogin, selectedPortal, onBack }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT"
  });

  const portalName =
    selectedPortal === "SCHOOL" ? "School Portal" : "College Portal";

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setNotice("");
  };

  const submit = (e) => {
    e.preventDefault();

    if (mode === "register") {
      setNotice(
        "Registration submitted! Your account is pending admin approval."
      );
      return;
    }

    // Temporary frontend demo only.
    onLogin(form.role, selectedPortal);
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={30} />
          </div>
          <div>
            <strong>Education Hub</strong>
            <span>SMART CAMPUS MANAGEMENT</span>
          </div>
        </div>

        <div className="auth-hero">
          <span className="auth-eyebrow">{portalName.toUpperCase()}</span>
          <h1>Learn. Grow.<br />Achieve More.</h1>
          <p>
            One connected platform for students, faculty,
            parents and administrators.
          </p>

          <div className="auth-feature">
            <div><BookOpen size={20} /></div>
            <section>
              <strong>Smart Learning</strong>
              <span>Courses, assignments and study resources.</span>
            </section>
          </div>

          <div className="auth-feature">
            <div><Users size={20} /></div>
            <section>
              <strong>Connected Campus</strong>
              <span>Stay connected with your institution.</span>
            </section>
          </div>

          <div className="auth-feature">
            <div><ShieldCheck size={20} /></div>
            <section>
              <strong>Secure Access</strong>
              <span>Role-based access for every user.</span>
            </section>
          </div>
        </div>

        <div className="auth-left-footer">
          Education Hub © 2026. All rights reserved.
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <button
            type="button"
            className="auth-back-button"
            onClick={onBack}
          >
            <ArrowLeft size={17} /> Change Portal
          </button>

          <div className="auth-card-logo">
            <GraduationCap size={28} />
          </div>

          <span className="auth-card-eyebrow">
            {portalName.toUpperCase()}
          </span>

          <h2>
            {mode === "login" ? "Welcome back!" : "Create your account"}
          </h2>

          <p className="auth-description">
            {mode === "login"
              ? `Enter your details to access your ${selectedPortal.toLowerCase()} portal.`
              : `Join your ${selectedPortal.toLowerCase()} digital learning community.`}
          </p>

          <div className="auth-tabs">
            <button
              className={mode === "login" ? "selected" : ""}
              onClick={() => {
                setMode("login");
                setNotice("");
              }}
              type="button"
            >
              Login
            </button>

            <button
              className={mode === "register" ? "selected" : ""}
              onClick={() => {
                setMode("register");
                setNotice("");
              }}
              type="button"
            >
              Register
            </button>
          </div>

          <form onSubmit={submit}>
            {mode === "register" && (
              <label className="auth-label">
                Full Name
                <div className="auth-input">
                  <User size={18} />
                  <input
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={update}
                    required
                  />
                </div>
              </label>
            )}

            <label className="auth-label">
              Email Address
              <div className="auth-input">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={update}
                  required
                />
              </div>
            </label>

            <label className="auth-label">
              Password
              <div className="auth-input">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={update}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </label>

            <label className="auth-label">
              Select Your Role
              <select
                name="role"
                value={form.role}
                onChange={update}
                className="auth-role"
              >
                <option value="STUDENT">Student</option>
                <option value="FACULTY">Faculty</option>
                <option value="PARENT">Parent</option>
                <option value="ADMIN">Admin (Demo)</option>
              </select>
            </label>

            {mode === "login" && (
              <div className="auth-forgot">
                <span>Secure {selectedPortal} Login</span>
                <ShieldCheck size={15} />
              </div>
            )}

            {notice && (
              <div className="auth-notice">
                {notice}
              </div>
            )}

            <button className="auth-submit" type="submit">
              {mode === "login" ? "Sign In" : "Create Account"}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-switch">
            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setNotice("");
              }}
              type="button"
            >
              {mode === "login" ? "Register Now" : "Login"}
            </button>
          </div>

          <div className="auth-security">
            <ShieldCheck size={15} />
            Education Hub | {portalName}
          </div>
        </div>
      </div>
    </div>
  );
}
