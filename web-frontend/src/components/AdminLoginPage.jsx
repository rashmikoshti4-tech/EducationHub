import { useState } from "react";
import { ShieldCheck, User, Mail, Lock, KeyRound, ArrowRight } from "lucide-react";
import api, { authApi } from "../services/api";
import "../styles/AuthPage.css";

export default function AdminLoginPage({ onLogin, selectedPortal = "SCHOOL" }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const portal = selectedPortal === "COLLEGE" ? "COLLEGE" : "SCHOOL";

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setNotice("");
  };

  const completeLogin = async (data) => {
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

    if (userObj?.role !== "ADMIN") {
      setNotice("Only Admin accounts can access /admin-login.");
      return;
    }

    window.history.replaceState({}, "", "/");
    onLogin("ADMIN", portal, userObj);
  };

  const submit = async (e) => {
    e.preventDefault();
    setNotice("");
    setLoading(true);

    try {
      if (otpStep) {
        const res = await api.post("/api/auth/2fa/verify/", {
          username: form.username.trim(),
          email: form.email.trim(),
          otp: otpCode.trim(),
        });
        await completeLogin(res.data || {});
        return;
      }

      const res = await authApi.login({
        portal: "ADMIN",
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      const data = res.data || {};
      if (data.otp_required) {
        setOtpStep(true);
        setOtpCode("");
        setNotice(data.message || "2FA OTP sent to your email.");
        return;
      }

      await completeLogin(data);
    } catch (err) {
      const errData = err.response?.data;
      const firstFieldError =
        errData && typeof errData === "object"
          ? Object.entries(errData).find(([, v]) => Array.isArray(v) && v.length)
          : null;

      setNotice(
        errData?.detail ||
          errData?.non_field_errors?.[0] ||
          (firstFieldError ? `${firstFieldError[0]}: ${firstFieldError[1][0]}` : null) ||
          "Admin login failed. Check username, email, and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-right" style={{ width: "100%" }}>
        <div className="auth-card">
          <div className="auth-card-logo">
            <ShieldCheck size={28} />
          </div>
          <span className="auth-card-eyebrow">ADMIN PORTAL</span>
          <h2>{otpStep ? "Verify Admin 2FA OTP" : "Administrator Login"}</h2>
          <p className="auth-description">
            {otpStep
              ? `Enter the 6-digit OTP sent to ${form.email}.`
              : "Username, Email, and Password are required for Admin access."}
          </p>

          <form onSubmit={submit}>
            {otpStep ? (
              <label className="auth-label">
                6-Digit OTP
                <div className="auth-input">
                  <KeyRound size={18} />
                  <input
                    type="text"
                    maxLength={6}
                    minLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                </div>
              </label>
            ) : (
              <>
                <label className="auth-label">
                  Admin Username
                  <div className="auth-input">
                    <User size={18} />
                    <input
                      type="text"
                      name="username"
                      placeholder="admin123"
                      value={form.username}
                      onChange={update}
                      required
                    />
                  </div>
                </label>

                <label className="auth-label">
                  Admin Email
                  <div className="auth-input">
                    <Mail size={18} />
                    <input
                      type="email"
                      name="email"
                      placeholder="admin@gmail.com"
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
                      type="password"
                      name="password"
                      placeholder="Enter admin password"
                      value={form.password}
                      onChange={update}
                      required
                    />
                  </div>
                </label>
              </>
            )}

            {notice && <div className="auth-notice">{notice}</div>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Please wait..." : otpStep ? "Verify OTP" : "Send 2FA OTP"}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-switch">
            <a href="/">Back to Normal Portal</a>
          </div>
        </div>
      </div>
    </div>
  );
}