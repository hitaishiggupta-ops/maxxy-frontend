"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Phone,
  Lock,
  ArrowLeft,
  ChevronRight,
  CheckCircle,
  ShieldCheck,
  Timer,
} from "lucide-react";

import {
  sendOtp,
  loginWithOtp,
} from "@/services/authService";

import { useAuth } from "@/context/AuthContext";

export default function LoginOtpPage() {

  const router = useRouter();
  const auth = useAuth();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  const [step, setStep] = useState(1);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [timer, setTimer] = useState(0);

  const [attemptsLeft, setAttemptsLeft] =
    useState(3);

  const [generatedOtp, setGeneratedOtp] =
    useState("");

  useEffect(() => {

    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);

  }, [timer]);

  const handleSendOtp = async () => {

    if (!phone) {
      setError("Please enter your mobile number.");
      return;
    }

    try {

      setLoading(true);

      setError("");

      setMessage("");

      const response =
        await sendOtp({
          phone,
          purpose: "login",
        });

      setGeneratedOtp(
        String(response.data.otp)
      );

      setStep(2);

      setTimer(30);

      setAttemptsLeft(3);

      setMessage(
        "OTP sent successfully."
      );

      /* Demo only */

      alert(
        `OTP : ${response.data.otp}`
      );

    }

    catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to send OTP."
      );

    }

    finally {

      setLoading(false);

    }

  };

  const handleLogin = async () => {

    if (!otp) {
      setError("Please enter OTP.");
      return;
    }

    try {

      setLoading(true);

      setError("");

      const response =
        await loginWithOtp({
          phone,
          otp,
        });

      auth.login(
        response.data.token,
        response.data.user
      );

      router.push("/dashboard");

    }

    catch (err) {

      setAttemptsLeft((prev) =>
        prev > 0 ? prev - 1 : 0
      );

      setError(
        err.response?.data?.message ||
        "Invalid OTP."
      );

    }

    finally {

      setLoading(false);

    }

  };

  const leftFeatures = [

    "Verified Drivers",

    "Live Ride Tracking",

    "Safe & Secure OTP Login",

    "24×7 Customer Support",

  ];

  const inputStyle = {

    width: "100%",

    padding: "14px 18px 14px 48px",

    borderRadius: 12,

    border: "1px solid #E2E8F0",

    outline: "none",

    fontSize: 15,

    boxSizing: "border-box",

  };

  return (

    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
      }}
    >

      {/* LEFT PANEL */}

      <div
        style={{
          background: "var(--navy)",
          color: "#fff",
          padding: "60px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
        }}
      >

        <div
          style={{
            position: "absolute",
            width: 350,
            height: 350,
            borderRadius: "50%",
            background:
              "rgba(255,255,255,.04)",
            right: -80,
            top: -80,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 70,
            }}
          >

            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >

              <ShieldCheck
                color="white"
                size={22}
              />

            </div>

            <h2
              style={{
                color: "#fff",
                margin: 0,
                fontSize: 32,
              }}
            >
              MAXXXY
            </h2>

          </div>

          <h1
            style={{
              color: "#fff",
              fontSize: 52,
              lineHeight: 1.15,
              marginBottom: 20,
            }}
          >

            Welcome
            <br />

            <span
              style={{
                color: "var(--accent)",
              }}
            >
              Back.
            </span>

          </h1>

          <p
            style={{
              color: "#CBD5E1",
              fontSize: 18,
              lineHeight: 1.8,
              maxWidth: 420,
            }}
          >

            Login securely using your
            registered mobile number and
            OTP verification.

          </p>

          <div
            style={{
              marginTop: 60,
            }}
          >

            {leftFeatures.map((item) => (

              <div
                key={item}
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >

                <CheckCircle
                  size={18}
                  color="#CE6A6C"
                />

                <span
                  style={{
                    color: "#CBD5E1",
                  }}
                >
                  {item}
                </span>

              </div>

            ))}

          </div>

        </div>

        <p
          style={{
            color: "#64748B",
          }}
        >

          © 2026 Maxxxy Rides

        </p>

      </div>

      {/* RIGHT PANEL */}

      <div
        style={{
          background: "#FAFAFA",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 70,
        }}
      >

        <div
          style={{
            width: "100%",
            maxWidth: 430,
          }}
        >

          <button
            onClick={() => router.push("/")}
            style={{
              background: "none",
              border: "none",
              display: "flex",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
              color: "#64748B",
              marginBottom: 35,
            }}
          >

            <ArrowLeft size={17} />

            Back to Home

          </button>
                    {/* Step Indicator */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 35,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background:
                    step === 1
                      ? "var(--accent)"
                      : "var(--navy)",
                  color: "#fff",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontWeight: 700,
                }}
              >
                {step === 1 ? "1" : "✓"}
              </div>

              <span
                style={{
                  fontWeight: 600,
                  color:
                    step === 1
                      ? "var(--navy)"
                      : "#94A3B8",
                }}
              >
                Phone
              </span>
            </div>

            <div
              style={{
                flex: 1,
                height: 1,
                background:
                  step === 2
                    ? "var(--navy)"
                    : "#CBD5E1",
                margin: "0 14px",
              }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background:
                    step === 2
                      ? "var(--accent)"
                      : "#CBD5E1",
                  color:
                    step === 2
                      ? "#fff"
                      : "#64748B",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontWeight: 700,
                }}
              >
                2
              </div>

              <span
                style={{
                  fontWeight: 600,
                  color:
                    step === 2
                      ? "var(--navy)"
                      : "#94A3B8",
                }}
              >
                Verify OTP
              </span>
            </div>
          </div>

          <h2
            style={{
              marginTop: 0,
              marginBottom: 8,
              color: "var(--navy)",
              fontSize: 30,
            }}
          >
            {step === 1
              ? "Login with OTP"
              : "Verify OTP"}
          </h2>

          <p
            style={{
              color: "#64748B",
              marginBottom: 30,
            }}
          >
            {step === 1
              ? "Enter your registered mobile number."
              : `OTP sent to +91 ${phone}`}
          </p>

          {error && (
            <div
              style={{
                background: "#FFF1EE",
                color: "#DC2626",
                padding: 14,
                borderRadius: 10,
                marginBottom: 20,
                fontSize: 14,
              }}
            >
              {error}
            </div>
          )}

          {message && (
            <div
              style={{
                background: "#ECFDF5",
                color: "#059669",
                padding: 14,
                borderRadius: 10,
                marginBottom: 20,
                fontSize: 14,
              }}
            >
              {message}
            </div>
          )}

          {/* STEP 1 */}

          {step === 1 && (

            <>

              <label
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  marginBottom: 8,
                  display: "block",
                }}
              >
                Mobile Number
              </label>

              <div
                style={{
                  position: "relative",
                  marginBottom: 25,
                }}
              >

                <Phone
                  size={18}
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 16,
                    transform:
                      "translateY(-50%)",
                    color: "#94A3B8",
                  }}
                />

                <input
                  type="text"
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(
                      e.target.value
                    );
                    setError("");
                  }}
                  style={inputStyle}
                />

              </div>

              <button
                onClick={handleSendOtp}
                disabled={loading}
                style={{
                  width: "100%",
                  background: "var(--navy)",
                  color: "#fff",
                  border: "none",
                  padding: 15,
                  borderRadius: 12,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 15,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 8,
                }}
              >

                {loading
                  ? "Sending..."
                  : "Send OTP"}

                <ChevronRight
                  size={18}
                />

              </button>

            </>

          )}

          {/* STEP 2 */}

          {step === 2 && (

            <>
                          <label
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  marginBottom: 8,
                  display: "block",
                }}
              >
                Enter OTP
              </label>

              <div
                style={{
                  position: "relative",
                  marginBottom: 25,
                }}
              >
                <Lock
                  size={18}
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 16,
                    transform: "translateY(-50%)",
                    color: "#94A3B8",
                  }}
                />

                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value);
                    setError("");
                  }}
                  style={{
                    ...inputStyle,
                    letterSpacing: "8px",
                    fontSize: 22,
                    textAlign: "center",
                    paddingLeft: 20,
                  }}
                />
              </div>

              {/* Timer */}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 25,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "#64748B",
                    fontSize: 14,
                  }}
                >
                  <Timer size={16} />

                  {timer > 0
                    ? `Resend OTP in ${timer}s`
                    : "Didn't receive OTP?"}
                </div>

                <button
                  disabled={timer > 0}
                  onClick={handleSendOtp}
                  style={{
                    border: "none",
                    background: "none",
                    color:
                      timer > 0
                        ? "#94A3B8"
                        : "var(--accent)",
                    cursor:
                      timer > 0
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  Resend OTP
                </button>
              </div>

              {/* Attempts */}

              <div
                style={{
                  background: "#FFF7F5",
                  border: "1px solid #F3D6D6",
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 25,
                  color: "#64748B",
                  fontSize: 14,
                }}
              >
                Remaining Attempts :
                <strong
                  style={{
                    color: "var(--accent)",
                    marginLeft: 6,
                  }}
                >
                  {attemptsLeft}/3
                </strong>
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                style={{
                  width: "100%",
                  background: "var(--accent)",
                  color: "#fff",
                  border: "none",
                  padding: 15,
                  borderRadius: 12,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 15,
                  marginBottom: 15,
                }}
              >
                {loading
                  ? "Logging In..."
                  : "Login"}
              </button>

              <button
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setError("");
                }}
                style={{
                  width: "100%",
                  background: "#fff",
                  color: "var(--navy)",
                  border: "1px solid #CBD5E1",
                  padding: 14,
                  borderRadius: 12,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Change Mobile Number
              </button>

            </>

          )}

          <p
            style={{
              textAlign: "center",
              marginTop: 35,
              color: "#64748B",
              fontSize: 14,
            }}
          >
            Don't have an account?{" "}
            <Link
              href="/register"
              style={{
                color: "var(--accent)",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Create Account
            </Link>
          </p>

        </div>

      </div>

    </div>

  );

}
          