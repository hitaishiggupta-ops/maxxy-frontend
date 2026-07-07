"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { sendContact } from "@/services/websiteService";

const contactItems = [
  {
    icon: Mail,
    label: "Email Us",
    value: "support@maxxxy.com",
    sub: "We reply within 24 hours",
  },
  {
    icon: Phone,
    label: "Call Us",
    value: "+91 XXXXX XXXXX",
    sub: "Mon – Sat, 9am – 7pm",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Jodhpur, Rajasthan",
    sub: "India",
  },
];

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [focused, setFocused] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await sendContact(formData);
      setSuccess(true);
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      alert("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (name) => ({
    width: "100%",
    padding: "15px 18px",
    border: `1.5px solid ${focused === name ? "var(--navy)" : "#E2E8F0"}`,
    borderRadius: 12,
    fontSize: 15,
    outline: "none",
    fontFamily: "inherit",
    color: "#0F172A",
    background: focused === name ? "#FAFAFA" : "#fff",
    boxSizing: "border-box",
    transition: "border-color 0.2s, background 0.2s",
    resize: "none",
  });

  return (
    <section
      id="contact"
      style={{
        padding: "120px 8%",
        background: "#F8FAFC",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative blob */}
      <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "rgba(206,106,108,0.04)", top: -150, right: -100, pointerEvents: "none" }} />

      <div style={{ maxWidth: 1300, margin: "0 auto" }}>

        {/* ── Header ── */}
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div style={{
            display: "inline-block",
            color: "var(--accent)", fontWeight: 700,
            fontSize: 13, letterSpacing: "1.5px",
            textTransform: "uppercase", marginBottom: 16,
          }}>
            Contact Us
          </div>
          <h2 style={{
            fontSize: 50, fontWeight: 800,
            color: "var(--navy)", letterSpacing: "-1px",
            margin: "0 0 16px", lineHeight: 1.15,
          }}>
            We're here to help
          </h2>
          <p style={{
            color: "#64748B", maxWidth: 560,
            margin: "0 auto", lineHeight: 1.8, fontSize: 17,
          }}>
            Reach out for ride support, driver partnerships or any query — our team responds fast.
          </p>
        </div>

        {/* ── Two column layout ── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.4fr",
          gap: 48,
          alignItems: "start",
        }}>

          {/* LEFT — info */}
          <div>
            {/* Dark info card */}
            <div style={{
              background: "var(--navy)",
              borderRadius: 24,
              padding: "40px 36px",
              marginBottom: 24,
              position: "relative",
              overflow: "hidden",
            }}>
              {/* decorative circle */}
              <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(206,106,108,0.08)", bottom: -60, right: -60 }} />

              <h3 style={{ color: "#fff", fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>
                Contact Information
              </h3>
              <p style={{ color: "#64748B", fontSize: 14, margin: "0 0 36px", lineHeight: 1.7 }}>
                We're available across all channels — pick what works best for you.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                {contactItems.map(({ icon: Icon, label, value, sub }) => (
                  <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: "rgba(206,106,108,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <Icon size={20} color="var(--accent)" />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 4 }}>
                        {label}
                      </div>
                      <div style={{ color: "var(--navy)", fontWeight: 600, fontSize: 15 }}>{value}</div>
                      <div style={{ color: "#475569", fontSize: 13, marginTop: 2 }}>{sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability badge */}
            <div style={{
              background: "#fff",
              border: "1px solid #E2E8F0",
              borderRadius: 16,
              padding: "18px 22px",
              display: "flex", alignItems: "center", gap: 14,
            }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E", flexShrink: 0, boxShadow: "0 0 0 3px #dcfce7" }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--navy)" }}>Support is online</div>
                <div style={{ fontSize: 13, color: "#64748B" }}>Typical response time: under 2 hours</div>
              </div>
            </div>
          </div>

          {/* RIGHT — form */}
          <div style={{
            background: "#fff",
            border: "1px solid #F1F5F9",
            borderRadius: 24,
            padding: "44px 40px",
            boxShadow: "0 8px 40px rgba(16,24,40,0.06)",
          }}>
            <h3 style={{ fontSize: 22, fontWeight: 700, color: "var(--navy)", margin: "0 0 6px" }}>
              Send us a message
            </h3>
            <p style={{ color: "#64748B", fontSize: 14, margin: "0 0 32px" }}>
              Fill out the form and we'll get back to you shortly.
            </p>

            {success && (
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                background: "#F0FDF4", border: "1px solid #BBF7D0",
                borderRadius: 12, padding: "14px 18px", marginBottom: 24,
              }}>
                <CheckCircle size={18} color="#22C55E" />
                <span style={{ fontSize: 14, color: "#15803D", fontWeight: 600 }}>
                  Message sent! We'll get back to you soon.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Full Name</label>
                  <input
                    name="name"
                    placeholder="Rahul Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    onFocus={() => setFocused("name")}
                    onBlur={() => setFocused(null)}
                    required
                    style={inputStyle("name")}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Email Address</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused(null)}
                    required
                    style={inputStyle("email")}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Message</label>
                <textarea
                  name="message"
                  rows={6}
                  placeholder="Tell us how we can help you..."
                  value={formData.message}
                  onChange={handleChange}
                  onFocus={() => setFocused("message")}
                  onBlur={() => setFocused(null)}
                  required
                  style={inputStyle("message")}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", padding: "16px",
                  background: loading ? "#94A3B8" : "var(--navy)",
                  color: "#fff", border: "none", borderRadius: 12,
                  fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  letterSpacing: "0.2px",
                  transition: "background 0.2s",
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "var(--accent)"; }}
                onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "var(--navy)"; }}
              >
                {loading ? "Sending..." : (
                  <>
                    Send Message
                    <Send size={17} />
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}