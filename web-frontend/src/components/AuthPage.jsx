
import { useState } from "react";
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Users,
  ArrowLeft,
} from "lucide-react";

import { authApi } from "../services/api";
import "./AuthPage.css";

export default function AuthPage({ onLogin, selectedPortal, onBack }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [pendingUsername, setPendingUsername] = useState("");

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "STUDENT",
  });

  const portalName =
    selectedPortal === "SCHOOL"
      ? "School Portal"
      : "College Portal";

  // Update form values
  const update = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setNotice("");
  };

  // Backend error handling
  const getError = (error) => {
    const data = error.response?.data;
    const status = error.response?.status;

    console.error("API ERROR:", error);
    console.error("BACKEND RESPONSE:", data);

    if (!error.response) {
      return "Cannot connect to backend. Please check if server is running.";
    }

    if (typeof data === "string") {
      if (
        data.trim().startsWith("<!DOCTYPE") ||
        data.trim().startsWith("<html") ||
        data.trim().startsWith("<")
      ) {
        return `Server returned an HTML error (HTTP ${status}). Check the API URL and backend terminal.`;
      }

      return data;
    }

    if (data?.detail) {
      return data.detail;
    }

    if (data?.message) {
      return data.message;
    }

    if (data?.non_field_errors) {
      return data.non_field_errors.join(" ");
    }

    if (data && typeof data === "object") {
      const firstError = Object.values(data).flat()[0];

      if (typeof firstError === "string") {
        return firstError;
      }
    }

    return `Request failed (HTTP ${status}). Check backend terminal.`;
  };

  // Complete successful login
  const completeLogin = (data) => {
    if (!data?.access || !data?.refresh || !data?.user) {
      setNotice(
        "Login response is incomplete. Please contact administrator."
      );
      return;
    }

    localStorage.setItem("accessToken", data.access);
    localStorage.setItem("refreshToken", data.refresh);
    localStorage.setItem("user", JSON.stringify(data.user));

    onLogin(
      data.user.role,
      selectedPortal,
      data.user
    );
  };

  // Login, registration and OTP submission
  const submit = async (e) => {
    e.preventDefault();

    setNotice("");
    setLoading(true);

    try {
      // OTP verification
      if (otpStep) {
        const response = await authApi.verify2FA({
          username: pendingUsername,
          otp: otp,
        });

        completeLogin(response.data);
        return;
      }

      // Registration
      if (mode === "register") {
        const response = await authApi.register({
          username: form.username,
          email: form.email,
          password: form.password,
          role: form.role,
        });

        setNotice(
          response.data.message ||
          "Registration successful! Your account is pending admin approval."
        );

        setMode("login");

        setForm((previous) => ({
          ...previous,
          password: "",
        }));

        return;
      }

      // Normal login
      const response = await authApi.login({
        username: form.username,
        password: form.password,
      });

      // Admin / Faculty OTP
      if (response.data.otp_required) {
        setPendingUsername(
          response.data.username || form.username
        );

        setOtpStep(true);

        setNotice(
          response.data.message ||
          "OTP sent. Please check your registered email."
        );

        return;
      }

      // Student / Parent direct login
      completeLogin(response.data);

    } catch (error) {
      setNotice(getError(error));
    } finally {
      setLoading(false);
    }
  };

  // Back button
  const handleBack = () => {
    if (otpStep) {
      setOtpStep(false);
      setOtp("");
      setNotice("");
    } else {
      onBack();
    }
  };

  return (
    <div className="auth-page">

      {/* LEFT SIDE */}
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

          <span className="auth-eyebrow">
            {portalName.toUpperCase()}
          </span>

          <h1>
            Learn. Grow.
            <br />
            Achieve More.
          </h1>

          <p>
            One connected platform for students, faculty,
            parents and administrators.
          </p>

          <div className="auth-feature">
            <div>
              <BookOpen size={20} />
            </div>

            <section>
              <strong>Smart Learning</strong>
              <span>
                Courses, assignments and study resources.
              </span>
            </section>
          </div>

          <div className="auth-feature">
            <div>
              <Users size={20} />
            </div>

            <section>
              <strong>Connected Campus</strong>
              <span>
                Stay connected with your institution.
              </span>
            </section>
          </div>

          <div className="auth-feature">
            <div>
              <ShieldCheck size={20} />
            </div>

            <section>
              <strong>Secure Access</strong>
              <span>
                Role-based access for every user.
              </span>
            </section>
          </div>

        </div>

        <div className="auth-left-footer">
          Education Hub © 2026. All rights reserved.
        </div>

      </div>

      {/* RIGHT SIDE */}
      <div className="auth-right">

        <div className="auth-card">

          <button
            type="button"
            className="auth-back-button"
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            {otpStep ? "Back to Login" : "Change Portal"}
          </button>

          <div className="auth-card-logo">
            <GraduationCap size={28} />
          </div>

          <span className="auth-card-eyebrow">
            {portalName.toUpperCase()}
          </span>

          <h2>
            {otpStep
              ? "Verify OTP"
              : mode === "login"
                ? "Welcome back!"
                : "Create your account"}
          </h2>

          <p className="auth-description">
            {otpStep
              ? "Enter the 6-digit OTP sent to your registered email."
              : mode === "login"
                ? `Enter your details to access your ${selectedPortal.toLowerCase()} portal.`
                : `Join your ${selectedPortal.toLowerCase()} digital learning community.`}
          </p>

          {/* LOGIN / REGISTER TABS */}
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

          {/* FORM */}
          <form onSubmit={submit}>

            {otpStep ? (

              // OTP INPUT
              <label className="auth-label">
                Enter OTP

                <div className="auth-input">
                  <ShieldCheck size={18} />

                  <input
                    type="text"
                    name="otp"
                    placeholder="6-digit OTP"
                    value={otp}
                    onChange={(e) => {
                      setOtp(
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      );

                      setNotice("");
                    }}
                    maxLength={6}
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    autoComplete="one-time-code"
                    required
                  />
                </div>
              </label>

            ) : (

              <>
                {/* USERNAME */}
                <label className="auth-label">
                  Username

                  <div className="auth-input">
                    <User size={18} />

                    <input
                      type="text"
                      name="username"
                      placeholder="Enter your username"
                      value={form.username}
                      onChange={update}
                      autoComplete="username"
                      required
                    />
                  </div>
                </label>

                {/* REGISTRATION FIELDS */}
                {mode === "register" && (
                  <>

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
                          autoComplete="email"
                          required
                        />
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
                        <option value="STUDENT">
                          Student
                        </option>

                        <option value="FACULTY">
                          Faculty
                        </option>

                        <option value="PARENT">
                          Parent
                        </option>
                      </select>
                    </label>

                  </>
                )}

                {/* PASSWORD */}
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
                      autoComplete={
                        mode === "login"
                          ? "current-password"
                          : "new-password"
                      }
                      required
                      minLength={6}
                    />

                    <button
                      type="button"
                      className="auth-eye"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>

                  </div>
                </label>

              </>
            )}

            {/* SECURITY MESSAGE */}
            {mode === "login" && !otpStep && (
              <div className="auth-forgot">
                <span>
                  Secure {selectedPortal} Login
                </span>

                <ShieldCheck size={15} />
              </div>
            )}

            {/* ERROR / SUCCESS MESSAGE */}
            {notice && (
              <div
                className="auth-notice"
                role="alert"
              >
                {notice}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              className="auth-submit"
              type="submit"
              disabled={
                loading ||
                (otpStep && otp.length !== 6)
              }
            >
              {loading
                ? "Please wait..."
                : otpStep
                  ? "Verify OTP"
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}

              {!loading && (
                <ArrowRight size={18} />
              )}
            </button>

          </form>

          {/* SWITCH LOGIN / REGISTER */}
          {!otpStep && (
            <div className="auth-switch">

              {mode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                onClick={() => {
                  setMode(
                    mode === "login"
                      ? "register"
                      : "login"
                  );

                  setNotice("");
                }}
                type="button"
              >
                {mode === "login"
                  ? "Register Now"
                  : "Login"}
              </button>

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
