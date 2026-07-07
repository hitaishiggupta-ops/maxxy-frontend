"use client";

import { ShieldCheck, MapPin, BadgeIndianRupee, Headphones } from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Drivers",
    desc: "Every driver on Maxxxy is background-verified, licensed and approved before their first ride.",
  },
  {
    icon: MapPin,
    title: "Live GPS Tracking",
    desc: "Track your ride from pickup to drop in real time — share your trip with family anytime.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Transparent Fares",
    desc: "See your exact fare before you book. No hidden charges, no surge surprises.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Our dedicated support team is available around the clock to resolve any ride concern.",
  },
];

export default function WhyChooseUs() {
  return (
    <section style={{ padding: "110px 8%", background: "#F8FAFC" }}>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1.3fr",
        gap: 80, alignItems: "center",
        maxWidth: 1400, margin: "0 auto",
      }}>

        {/* LEFT */}
        <div>
          <div style={{
            display: "inline-block",
            color: "var(--accent)", fontWeight: 600,
            fontSize: 13, letterSpacing: "1.5px",
            textTransform: "uppercase", marginBottom: 20,
          }}>
            Why Maxxxy
          </div>

          <h2 style={{
            fontSize: 50, fontWeight: 800,
            color: "var(--navy)", lineHeight: 1.15,
            letterSpacing: "-1px", margin: "0 0 24px",
          }}>
            Safe, Smart &<br />Reliable Rides
          </h2>

          <p style={{
            color: "#64748B", fontSize: 17, lineHeight: 1.85,
            marginBottom: 44, maxWidth: 440,
          }}>
            Maxxxy combines technology, safety and convenience to deliver a seamless travel experience. From verified drivers to real-time tracking, everything is built around your comfort.
          </p>

          {/* Stats */}
          <div style={{ display: "flex", gap: 0 }}>
            {[
              { value: "100%", label: "Verified Drivers" },
              { value: "24/7", label: "Customer Support" },
            ].map((stat, i) => (
              <div key={i} style={{
                paddingRight: 36, marginRight: 36,
                borderRight: i < 1 ? "1px solid #E2E8F0" : "none",
              }}>
                <div style={{ fontSize: 40, fontWeight: 800, color: "var(--navy)", letterSpacing: "-1px" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 14, color: "#64748B", marginTop: 6, fontWeight: 500 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — 2x2 feature cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {features.map((item, i) => {
            const Icon = item.icon;
            const isHighlighted = i === 1;
            return (
              <div
                key={i}
                style={{
                  background: isHighlighted ? "var(--navy)" : "#fff",
                  padding: "32px 28px",
                  borderRadius: 20,
                  border: isHighlighted ? "none" : "1px solid #F1F5F9",
                  boxShadow: isHighlighted
                    ? "0 20px 40px rgba(27,48,73,0.25)"
                    : "0 4px 20px rgba(16,24,40,0.04)",
                  transition: "0.3s",
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: isHighlighted ? "rgba(206,106,108,0.2)" : "var(--accent-light)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 22,
                }}>
                  <Icon size={24} color={isHighlighted ? "var(--accent)" : "var(--accent)"} />
                </div>

                <h3 style={{
                  fontSize: 17, fontWeight: 700,
                  color: isHighlighted ? "#fff" : "var(--navy)",
                  margin: "0 0 10px",
                }}>
                  {item.title}
                </h3>

                <p style={{
                  color: isHighlighted ? "#94A3B8" : "#64748B",
                  lineHeight: 1.75, margin: 0, fontSize: 14,
                }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
