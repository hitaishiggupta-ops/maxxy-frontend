"use client";

import { MapPin, Car, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    number: "01",
    title: "Choose Locations",
    description: "Enter your pickup and destination to instantly see available rides and fares near you.",
  },
  {
    icon: Car,
    number: "02",
    title: "Select Your Ride",
    description: "Browse Mini, Economy, Business or Luxury options and pick what suits your journey.",
  },
  {
    icon: CheckCircle,
    number: "03",
    title: "Confirm & Travel",
    description: "Book in one tap, track your driver live, and enjoy a safe, transparent journey.",
  },
];

export default function HowItWorks() {
  return (
    <section style={{ padding: "110px 8%", background: "#F8FAFC" }}>

      <div style={{ maxWidth: 1400, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 70 }}>
          <div>
            <div style={{
              display: "inline-block",
              background: "#FFF1EE", color: "var(--accent)",
              padding: "7px 16px", borderRadius: 999,
              fontSize: 13, fontWeight: 600, marginBottom: 16,
            }}>
              HOW IT WORKS
            </div>
            <h2 style={{ fontSize: 48, fontWeight: 800, color: "var(--navy)", margin: 0, letterSpacing: "-1px" }}>
              Ride in 3 simple steps
            </h2>
          </div>
          <p style={{ color: "#64748B", fontSize: 16, maxWidth: 340, textAlign: "right", lineHeight: 1.7, margin: 0 }}>
            Get moving in minutes with our seamless booking process.
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, position: "relative" }}>

          {/* Connector line */}
          <div style={{
            position: "absolute",
            top: 44, left: "17%", right: "17%",
            height: 1,
            background: "linear-gradient(to right, var(--accent), #E2E8F0, var(--accent))",
            zIndex: 0,
          }} />

          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={i}
                style={{
                  background: "#fff",
                  borderRadius: 20,
                  padding: "40px 32px",
                  border: "1px solid #F1F5F9",
                  boxShadow: "0 4px 24px rgba(16,24,40,0.04)",
                  position: "relative",
                  zIndex: 1,
                  transition: "0.3s",
                }}
              >
                {/* Icon circle */}
                <div style={{
                  width: 72, height: 72, borderRadius: "50%",
                  background: i === 1 ? "var(--navy)" : "var(--accent-light)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 28,
                  boxShadow: i === 1 ? "0 8px 24px rgba(27,48,73,0.25)" : "none",
                }}>
                  <Icon size={28} color={i === 1 ? "#fff" : "var(--accent)"} />
                </div>

                {/* Step number */}
                <div style={{
                  position: "absolute", top: 28, right: 28,
                  fontSize: 13, fontWeight: 700, color: "#E2E8F0",
                  letterSpacing: "1px",
                }}>
                  {step.number}
                </div>

                <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--navy)", margin: "0 0 12px" }}>
                  {step.title}
                </h3>
                <p style={{ color: "#64748B", lineHeight: 1.75, margin: 0, fontSize: 15 }}>
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
