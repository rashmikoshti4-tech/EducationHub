import { useState } from "react";
import {
  GraduationCap, Mail, Lock, User, Eye, EyeOff,
  ArrowRight, BookOpen, ShieldCheck, Users, ArrowLeft, KeyRound, IdCard
} from "lucide-react";
import { authApi } from "../services/api";
import api from "../services/api";
import "../styles/AuthPage.css";

export default function AuthPage({ onLogin, selectedPortal, onBack }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const [otpStep, setOtpStep] = useState(false);
  const [otpUsername, setOtpUsername] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT",
    studentId: "",
    linkedStudentId: "",
  });

  const portalName =
    selectedPortal === "SCHOOL" ? "School Portal" : "College Portal";

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setNotice("");
  };

  const completeAuthLogin = async (data) => {
    const access = data.access || data.tokens?.access;
    const refresh = data.refresh || data.tokens?.refresh;
    if (access) localStorage.setItem("access_token", access);
    if (refresh) localStorage.setItem("refresh_token", refresh);

    let userObj = data.user || null;
    if (!userObj && access) {
      try {
        const meRes = await authApi.getMe();
        userObj = meRes.data || null;
      } catch {
        userObj = null;
      }
    }

    const role = userObj?.role || data.role || form.role;
    onLogin(role, selectedPortal, userObj || data);
  };

  const submit = async (e) => {
    e.preventDefault();
    setNotice("");
    setLoading(true);

    try {
      if (otpStep) {
        const res = await api.post("/api/auth/2fa/verify/", {
          username: otpUsername,
          otp: otpCode.trim(),
        });
        await completeAuthLogin(res.data || {});
        return;
      }

      if (mode === "register") {
        const payload = {
          full_name: form.name.trim(),
          username: form.email.split("@")[0].trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          institution_type: selectedPortal,
        };

        if (form.role === "STUDENT") {
          payload.student_id = form.studentId.trim();
        }
        if (form.role === "PARENT") {
          payload.linked_student_id = form.linkedStudentId.trim();
        }

        await authApi.register(payload);
        setNotice(
          "Registration submitted! Your account is pending admin approval."
        );
        return;
      }

      const rawIdentifier = form.email.trim();
      const loginPayload = {
        portal: "NORMAL",
        identifier: rawIdentifier,
        email: rawIdentifier.includes("@") ? rawIdentifier : "",
        password: form.password,
      };

      if (form.role === "STUDENT") {
        loginPayload.student_id = form.studentId.trim();
      }
      if (form.role === "PARENT") {
        loginPayload.linked_student_id = form.linkedStudentId.trim();
      }

      const res = await authApi.login(loginPayload);
      const data = res.data || {};
      if (data.otp_required) {
        setOtpUsername(data.username || rawIdentifier);
        setOtpCode("");
        setOtpStep(true);
        setNotice(
          data.message || "2FA OTP sent to your email. Enter the 6-digit OTP."
        );
        return;
      }

      await completeAuthLogin(data);
    } catch (err) {
      const errData = err.response?.data;
      const firstFieldError =
        errData && typeof errData === "object"
          ? Object.entries(errData).find(
              ([, v]) => Array.isArray(v) && v.length
            )
          : null;

      const detail =
        errData?.detail ||
        errData?.non_field_errors?.[0] ||
        (firstFieldError
          ? `${firstFieldError[0]}: ${firstFieldError[1][0]}`
          : null) ||
        "Request failed. Please check your details.";
      setNotice(detail);
    } finally {
      setLoading(false);
    }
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
            onClick={() => {
              setOtpStep(false);
              setOtpCode("");
              onBack();
            }}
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
            {otpStep
              ? "Verify 2FA OTP"
              : mode === "login"
              ? "Welcome back!"
              : "Create your account"}
          </h2>

          <p className="auth-description">
            {otpStep
              ? `Enter the 6-digit OTP sent for ${otpUsername}.`
              : mode === "login"
              ? `Enter your details to access your ${selectedPortal.toLowerCase()} portal.`
              : `Join your ${selectedPortal.toLowerCase()} digital learning community.`}
          </p>

          {!otpStep && (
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
          )}

          <form onSubmit={submit}>
            {otpStep ? (
              <label className="auth-label">
                6-Digit OTP
                <div className="auth-input">
                  <KeyRound size={18} />
                  <input
                    type="text"
                    name="otp"
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value);
                      setNotice("");
                    }}
                    maxLength={6}
                    minLength={6}
                    required
                  />
                </div>
              </label>
            ) : (
              <>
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
                  </select>
                </label>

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
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>

                {form.role === "STUDENT" && (
                  <label className="auth-label">
                    Student ID
                    <div className="auth-input">
                      <IdCard size={18} />
                      <input
                        type="text"
                        name="studentId"
                        placeholder="e.g. STU-2026-001"
                        value={form.studentId}
                        onChange={update}
                        required
                      />
                    </div>
                  </label>
                )}

                {form.role === "PARENT" && (
                  <label className="auth-label">
                    Linked Student ID
                    <div className="auth-input">
                      <IdCard size={18} />
                      <input
                        type="text"
                        name="linkedStudentId"
                        placeholder="Enter child's Student ID"
                        value={form.linkedStudentId}
                        onChange={update}
                        required
                      />
                    </div>
                  </label>
                )}
              </>
            )}

            {mode === "login" && !otpStep && (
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

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : otpStep
                ? "Verify OTP"
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
              <ArrowRight size={18} />
            </button>

            {otpStep && (
              <button
                type="button"
                className="auth-back-button"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode("");
                  setNotice("");
                }}
              >
                Back to Login
              </button>
            )}
          </form>

          {!otpStep && (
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
          )}

          {!otpStep && (
            <div className="auth-switch">
              Administrator?
              <a href="/admin-login">Admin Portal</a>
            </div>
          )}

          <div className="auth-security">
            <ShieldCheck size={15} />
            Education Hub | {portalName}
          </div>
        </div>
      </div>
    </div>
  );
}