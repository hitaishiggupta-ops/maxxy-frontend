"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import mini from "@/assets/services/mini.jpg";
import economy from "@/assets/services/economy.jpg";
import business from "@/assets/services/business.jpg";
import luxury from "@/assets/services/luxury.jpg";
import { ArrowUpRight } from "lucide-react";
import { getVehicleCategories } from "@/services/vehicleService";

const META = {
  Mini: {
    image: mini,
    tag: "Most Popular",
    desc: "Perfect for quick city trips and daily commuting at the most affordable price.",
    accent: "#4F86C6",
  },
  Economy: {
    image: economy,
    tag: "Best Value",
    desc: "Comfortable rides for everyday travel with extra space and added convenience.",
    accent: "#8E7CC3",
  },
  Business: {
    image: business,
    tag: "Corporate",
    desc: "Premium sedans built for professional journeys — always arrive in style.",
    accent: "#CE6A6C",
  },
  Luxury: {
    image: luxury,
    tag: "Top Class",
    desc: "Experience unmatched comfort with our top-tier luxury fleet and chauffeur service.",
    accent: "#3A8523",
  },
};

export default function ServicesSection() {
  const [services, setServices] = useState([]);
  const [hovered, setHovered] = useState(null);

  useEffect(() => { fetchServices(); }, []);

  const fetchServices = async () => {
    try {
      const res = await getVehicleCategories();
      setServices(res.data.data || []);
    } catch (e) { console.log(e); }
  };

  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="services"
      style={{
        padding: "110px 8%",
        background: "var(--sky)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background accent */}
      <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "rgba(206,106,108,0.04)", top: -200, right: -150, pointerEvents: "none" }} />

      <div style={{ maxWidth: 1400, margin: "0 auto" }}>

        {/* ── Header ── */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 64 }}>

          <div>
            <div style={{
              display: "inline-block",
              color: "var(--accent)", fontWeight: 700,
              fontSize: 13, letterSpacing: "1.5px",
              textTransform: "uppercase", marginBottom: 16,
            }}>
              Our Fleet
            </div>
            <h2 style={{
              fontSize: 50, fontWeight: 800, color: "#fff",
              letterSpacing: "-1px", margin: 0, lineHeight: 1.15,
            }}>
              A ride for<br />every occasion
            </h2>
          </div>

          <p style={{
            color: "#64748B", fontSize: 16, lineHeight: 1.8,
            maxWidth: 340, textAlign: "right", margin: 0,
          }}>
            From quick city hops to premium corporate travel — choose the ride that fits your journey perfectly.
          </p>

        </div>

        {/* ── Cards Grid ── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 24,
        }}>
          {services.map((service) => {
            const meta = META[service.name] || META["Mini"];
            const isHovered = hovered === service.id;

            return (
              <div
                key={service.id}
                onMouseEnter={() => setHovered(service.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  borderRadius: 20,
                  overflow: "hidden",
                  background: "#fff",
                  border: `1px solid ${isHovered ? meta.accent : "rgba(255,255,255,0.06)"}`,
                  boxShadow: isHovered
                    ? `0 24px 60px rgba(0,0,0,0.4), 0 0 0 1px ${meta.accent}33`
                    : "0 8px 32px rgba(0,0,0,0.2)",
                  transform: isHovered ? "translateY(-6px)" : "translateY(0)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
              >
                {/* Image */}
                <div style={{ position: "relative", width: "100%", height: 200, overflow: "hidden" }}>
                  <Image
                    src={meta.image}
                    alt={service.name}
                    fill
                    style={{
                      objectFit: "cover",
                      transform: isHovered ? "scale(1.06)" : "scale(1)",
                      transition: "transform 0.5s ease",
                    }}
                  />
                  {/* Gradient overlay */}
                  <div style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(to top, rgba(13,31,48,0.85) 0%, rgba(13,31,48,0.2) 50%, transparent 100%)",
                  }} />

                  {/* Tag badge */}
                  <div style={{
                    position: "absolute", top: 14, left: 14,
                    background: `${meta.accent}22`,
                    border: `1px solid ${meta.accent}55`,
                    color: "#fff",
                    padding: "5px 12px", borderRadius: 999,
                    fontSize: 11, fontWeight: 700, letterSpacing: "0.5px",
                    backdropFilter: "blur(8px)",
                  }}>
                    {meta.tag}
                  </div>

                  {/* Car name on image */}
                  <div style={{
                    position: "absolute", bottom: 14, left: 16,
                    color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px",
                  }}>
                    {service.name}
                  </div>
                </div>

                {/* Card body */}
                <div style={{ padding: "22px 22px 24px" }}>

                  {/* Price */}
                  <div style={{
                    display: "flex", alignItems: "baseline", gap: 4,
                    marginBottom: 12,
                  }}>
                    <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>from</span>
                    <span style={{
                      fontSize: 28, fontWeight: 800, color: meta.accent,
                      letterSpacing: "-0.5px", lineHeight: 1,
                    }}>
                      ₹{service.price_per_km}
                    </span>
                    <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>/km</span>
                  </div>

                  {/* Description */}
                  <p style={{
                    color: "#94A3B8", lineHeight: 1.75, margin: "0 0 22px",
                    fontSize: 14, minHeight: 60,
                  }}>
                    {meta.desc}
                  </p>

                  {/* CTA */}
                  <button
                    onClick={scrollToBooking}
                    style={{
                      width: "100%", padding: "13px 16px",
                      background: isHovered ? meta.accent : "rgb(17, 13, 82)",
                      color: "#fff",
                      border: `1px solid ${isHovered ? "transparent" : "rgba(255,255,255,0.1)"}`,
                      borderRadius: 10,
                      fontSize: 14, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      transition: "all 0.25s",
                      letterSpacing: "0.2px",
                    }}
                  >
                    Book This Ride
                    <ArrowUpRight size={16} />
                  </button>

                </div>
              </div>
            );
          })}
        </div>

        {/* ── Bottom trust strip ── */}
        <div style={{
          display: "flex", justifyContent: "center", gap: 48,
          marginTop: 56, paddingTop: 48,
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}>
          {[
            { label: "All fares visible before booking" },
            { label: "No hidden surge charges" },
            { label: "Cancel anytime" },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", flexShrink: 0 }} />
              <span style={{ fontSize: 14, color: "#64748B", fontWeight: 500 }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}