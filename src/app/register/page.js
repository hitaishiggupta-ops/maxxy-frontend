"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Phone, User, Mail, Lock, Calendar, ChevronRight, ArrowLeft, Check } from "lucide-react";
import { sendOtp, registerUser } from "@/services/authService";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

export default function RegisterPage() {
  const searchParams = useSearchParams();
  const role = searchParams.get("type") || "customer";
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [openOtp, setOpenOtp] = useState(false);
const [otpMessage, setOtpMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    type: role, name: "", email: "", phone: "", password: "", gender: "", dob: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSendOtp = async () => {
    if (!formData.phone) { setError("Please enter your phone number"); return; }
    setError("");
    try {
      const res = await sendOtp({ phone: formData.phone, purpose: "register" });
      setGeneratedOtp(String(res.data.otp));

setOtpMessage(`Your OTP is ${res.data.otp}`);

setOpenOtp(true);

setStep(2);
    } catch (err) { setError(err.response?.data?.message || "Failed to send OTP"); }
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) { setError(""); setStep(3); }
    else setError("Incorrect OTP. Please check and try again.");
  };

  const handleRegister = async () => {
    if (!formData.name || !formData.email) { setError("Please fill all fields"); return; }
    try {
      setLoading(true); setError("");
      const payload = { type: formData.type, name: formData.name, email: formData.email, phone: formData.phone, gender: formData.gender, dob: formData.dob };
      if (formData.type === "admin") payload.password = formData.password;
      const res = await registerUser(payload);
      alert(res.data.message);
      router.push("/login-otp");
    } catch (err) { setError(err.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const inputStyle = {
    width: "100%", padding: "13px 16px 13px 46px",
    border: "1.5px solid #E2E8F0", borderRadius: 10,
    fontSize: 15, outline: "none", boxSizing: "border-box",
    background: "#fff", color: "#0F172A", fontFamily: "inherit",
  };

  const labelStyle = { display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 };
  const fieldWrap = { marginBottom: 20 };

  const steps = ["Phone", "Verify", "Details"];

  return (
    <div style={{
      minHeight: "100vh",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
    }}>
      {/* LEFT PANEL */}
      <div style={{
        background: "var(--navy)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -100, right: -100 }} />
        <div style={{ position: "absolute", width: 250, height: 250, borderRadius: "50%", background: "rgba(206,106,108,0.06)", bottom: -60, left: -60 }} />

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, background: "var(--accent)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
                <rect x="9" y="11" width="14" height="10" rx="2"/>
                <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
            </div>
            <span style={{ color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px" }}>MAXXXY</span>
          </div>
        </div>

        {/* Center */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <h1 style={{ color: "#fff", fontSize: 44, fontWeight: 800, lineHeight: 1.2, margin: "0 0 20px" }}>
            Join thousands<br />
            <span style={{ color: "var(--accent)" }}>riding smarter.</span>
          </h1>
          <p style={{ color: "#B7C3D1", fontSize: 16, lineHeight: 1.8, maxWidth: 340, margin: "0 0 48px" }}>
            Create your account in under 2 minutes and start booking safe, affordable rides instantly.
          </p>

          {/* Feature list */}
          {["Verified & background-checked drivers", "Real-time GPS tracking", "Transparent pricing, no surge surprises", "24/7 customer support"].map((f) => (
            <div key={f} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(206,106,108,0.2)", border: "1px solid var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Check size={12} color="var(--accent)" />
              </div>
              <span style={{ color: "#CBD5E1", fontSize: 14 }}>{f}</span>
            </div>
          ))}
        </div>

        <p style={{ color: "#475569", fontSize: 13, margin: 0, position: "relative", zIndex: 2 }}>© 2026 Maxxxy Rides. All Rights Reserved.</p>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ background: "#FAFAFA", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 80px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          <button
            onClick={() => router.push("/")}
            style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 14, fontWeight: 500, marginBottom: 36, padding: 0 }}
          >
            <ArrowLeft size={16} /> Back to Home
          </button>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", marginBottom: 32 }}>
            {steps.map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: step > i + 1 ? "var(--navy)" : step === i + 1 ? "var(--accent)" : "#E2E8F0",
                    color: step >= i + 1 ? "#fff" : "#94A3B8",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700,
                  }}>
                    {step > i + 1 ? <Check size={13} /> : i + 1}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 500, color: step === i + 1 ? "var(--navy)" : "#94A3B8" }}>{s}</span>
                </div>
                {i < 2 && <div style={{ width: 32, height: 1, background: step > i + 1 ? "var(--navy)" : "#E2E8F0", margin: "0 8px" }} />}
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", margin: "0 0 6px" }}>
            {step === 1 && "Create your account"}
            {step === 2 && "Verify your number"}
            {step === 3 && "Complete your profile"}
          </h2>
          <p style={{ color: "#64748B", fontSize: 14, margin: "0 0 28px" }}>
            {step === 1 && `Registering as a ${formData.type === "driver" ? "Driver" : "Customer"}`}
            {step === 2 && `OTP sent to +91 ${formData.phone}`}
            {step === 3 && "Just a few more details and you're all set"}
          </p>

          {error && (
            <div style={{ background: "#FFF1EE", border: "1px solid #FECACA", color: "#DC2626", padding: "12px 16px", borderRadius: 10, fontSize: 14, marginBottom: 20 }}>
              {error}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <>
              {/* Role selector */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                {[{ value: "customer", label: "Rider" }, { value: "driver", label: "Driver" }].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setFormData({ ...formData, type: value })}
                    style={{
                      padding: "14px",
                      border: `1.5px solid ${formData.type === value ? "var(--navy)" : "#E2E8F0"}`,
                      borderRadius: 10,
                      background: formData.type === value ? "var(--navy)" : "#fff",
                      color: formData.type === value ? "#fff" : "#64748B",
                      fontWeight: 600, fontSize: 14, cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={fieldWrap}>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ position: "relative" }}>
                  <Phone size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input type="tel" name="phone" placeholder="+91 00000 00000" value={formData.phone} onChange={handleChange} style={inputStyle} />
                </div>
              </div>

              <button onClick={handleSendOtp} style={{
                width: "100%", padding: "15px", background: "var(--navy)", color: "#fff",
                border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}>
                Send OTP <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <>
              <div style={fieldWrap}>
                <label style={labelStyle}>Enter OTP</label>
                <input
                  type="text" placeholder="• • • • • •" value={otp}
                  onChange={(e) => { setOtp(e.target.value); setError(""); }}
                  maxLength={6}
                  style={{
                    width: "100%", padding: "18px", border: "1.5px solid #E2E8F0", borderRadius: 10,
                    fontSize: 28, letterSpacing: "12px", textAlign: "center", outline: "none",
                    boxSizing: "border-box", background: "#fff", fontFamily: "monospace",
                  }}
                />
              </div>

              <button onClick={verifyOtp} style={{ width: "100%", padding: "15px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 12 }}>
                Verify OTP
              </button>
              <button onClick={() => setStep(1)} style={{ width: "100%", padding: "13px", background: "transparent", color: "#64748B", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                ← Change Number
              </button>
            </>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <>
              <div style={fieldWrap}>
                <label style={labelStyle}>Full Name</label>
                <div style={{ position: "relative" }}>
                  <User size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input type="text" name="name" placeholder="Your full name" value={formData.name} onChange={handleChange} style={inputStyle} />
                </div>
              </div>
              <div style={fieldWrap}>
                <label style={labelStyle}>Email Address</label>
                <div style={{ position: "relative" }}>
                  <Mail size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} style={inputStyle} />
                </div>
              </div>
              {formData.type === "admin" && (
                <div style={fieldWrap}>
                  <label style={labelStyle}>Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={17} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                    <input type="password" name="password" placeholder="Create a strong password" value={formData.password} onChange={handleChange} style={inputStyle} />
                  </div>
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                <div>
                  <label style={labelStyle}>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} style={{ ...inputStyle, paddingLeft: 16 }}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Date of Birth</label>
                  <div style={{ position: "relative" }}>
                    <Calendar size={17} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                    <input type="date" name="dob" value={formData.dob} onChange={handleChange} style={inputStyle} />
                  </div>
                </div>
              </div>

              <button onClick={handleRegister} disabled={loading} style={{
                width: "100%", padding: "15px",
                background: loading ? "#94A3B8" : "var(--accent)",
                color: "#fff", border: "none", borderRadius: 10,
                fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              }}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </>
          )}

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#64748B" }}>
            Already have an account?{" "}
            <Link href="/login-otp" style={{ color: "var(--accent)", fontWeight: 700, textDecoration: "none" }}>Sign in</Link>
          </p>
        </div>
      </div>

      <Snackbar
  open={openOtp}
  autoHideDuration={6000}
  onClose={() => setOpenOtp(false)}
  anchorOrigin={{
    vertical: "top",
    horizontal: "right",
  }}
>
  <Alert
    severity="success"
    variant="filled"
    onClose={() => setOpenOtp(false)}
    sx={{
      width: "100%",
      fontWeight: 600,
    }}
  >
    {otpMessage}
  </Alert>
</Snackbar>
    </div>
  );
}
