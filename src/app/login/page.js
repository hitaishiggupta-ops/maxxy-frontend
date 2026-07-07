"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Smartphone, ArrowLeft } from "lucide-react";
import { loginUser } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await loginUser(formData);
      auth.login(response.data.token, response.data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
    }}>
      {/* LEFT PANEL — brand */}
      <div style={{
        background: "var(--navy)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -150, right: -150 }} />
        <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "rgba(206,106,108,0.06)", bottom: -80, left: -80 }} />

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
          }}>
            <div style={{
              width: 42, height: 42,
              background: "var(--accent)",
              borderRadius: 12,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
                <rect x="9" y="11" width="14" height="10" rx="2"/>
                <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
            </div>
            <span style={{ color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px" }}>MAXXXY</span>
          </div>
        </div>

        {/* Center text */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <h1 style={{ color: "#fff", fontSize: 48, fontWeight: 800, lineHeight: 1.15, margin: "0 0 20px" }}>
            Your ride,<br />
            <span style={{ color: "var(--accent)" }}>your way.</span>
          </h1>
          <p style={{ color: "#B7C3D1", fontSize: 17, lineHeight: 1.8, maxWidth: 360, margin: 0 }}>
            Verified drivers, transparent pricing and real-time tracking — all in one place.
          </p>

          {/* Testimonial card */}
          <div style={{
            marginTop: 48,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 16,
            padding: "24px 28px",
          }}>
            <p style={{ color: "#E2E8F0", fontSize: 15, lineHeight: 1.7, margin: "0 0 16px", fontStyle: "italic" }}>
              "Maxxxy has completely changed how I commute. Safe, on-time, every time."
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%",
                background: "var(--accent)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontWeight: 700, fontSize: 15,
              }}>P</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>Priya Sharma</div>
                <div style={{ color: "#64748B", fontSize: 12 }}>Daily Commuter, Jodhpur</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 2 }}>
          <p style={{ color: "#475569", fontSize: 13, margin: 0 }}>© 2026 Maxxxy Rides. All Rights Reserved.</p>
        </div>
      </div>

      {/* RIGHT PANEL — form */}
      <div style={{
        background: "#FAFAFA",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 80px",
      }}>
        <div style={{ width: "100%", maxWidth: 400 }}>

          <button
            onClick={() => router.push("/")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "none", border: "none", cursor: "pointer",
              color: "#64748B", fontSize: 14, fontWeight: 500,
              marginBottom: 36, padding: 0,
            }}
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>

          <h2 style={{ fontSize: 30, fontWeight: 800, color: "var(--navy)", margin: "0 0 8px" }}>
            Sign in
          </h2>
          <p style={{ color: "#64748B", fontSize: 15, margin: "0 0 36px" }}>
            Welcome back. Enter your credentials to continue.
          </p>

          {error && (
            <div style={{
              background: "#FFF1EE",
              border: "1px solid #FECACA",
              color: "#DC2626",
              padding: "12px 16px",
              borderRadius: 10,
              fontSize: 14,
              marginBottom: 24,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                <input
                  type="email" name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%", padding: "13px 16px 13px 46px",
                    border: "1.5px solid #E2E8F0", borderRadius: 10,
                    fontSize: 15, outline: "none", boxSizing: "border-box",
                    background: "#fff", color: "#0F172A",
                    fontFamily: "inherit",
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 32 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%", padding: "13px 48px 13px 46px",
                    border: "1.5px solid #E2E8F0", borderRadius: 10,
                    fontSize: 15, outline: "none", boxSizing: "border-box",
                    background: "#fff", color: "#0F172A",
                    fontFamily: "inherit",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: 14, top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    color: "#94A3B8", display: "flex", alignItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "15px",
                background: loading ? "#94A3B8" : "var(--navy)",
                color: "#fff", border: "none", borderRadius: 10,
                fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                letterSpacing: "0.3px",
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            {/* <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0" }}>
              <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
              <span style={{ color: "#94A3B8", fontSize: 13 }}>or</span>
              <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
            </div>

            <button
              type="button"
              onClick={() => router.push("/login-otp")}
              style={{
                width: "100%", padding: "14px",
                background: "#fff", color: "var(--navy)",
                border: "1.5px solid #E2E8F0", borderRadius: 10,
                fontSize: 15, fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}
            >
              <Smartphone size={17} />
              Continue with OTP
            </button> */}
          </form>

          <p style={{ textAlign: "center", marginTop: 28, fontSize: 14, color: "#64748B" }}>
            Don't have an account?{" "}
            <Link href="/register" style={{ color: "var(--accent)", fontWeight: 700, textDecoration: "none" }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
