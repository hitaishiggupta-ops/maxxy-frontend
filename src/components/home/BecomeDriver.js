"use client";

import Link from "next/link";
import Image from "next/image";
import driverBanner from "@/assets/home/driver-banner.jpg";
import { Clock, Wallet, Headphones } from "lucide-react";

const perks = [
  { icon: Clock, label: "Flexible Hours", desc: "Drive on your own schedule" },
  { icon: Wallet, label: "Weekly Earnings", desc: "Fast, reliable payouts" },
  { icon: Headphones, label: "Driver Support", desc: "24/7 dedicated assistance" },
];

export default function BecomeDriver() {
  return (
    <section style={{ background: "#F8FAFC", padding: "100px 8%" }}>
      <div style={{
        background: "var(--accent-light)",
        borderRadius: 28,
        overflow: "hidden",
        position: "relative",
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr",
        alignItems: "center",
        minHeight: "440px",
        padding: "0 70px",
      }}>
        {/* Decorative blobs */}
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -150, right: -100, pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "rgba(206,106,108,0.06)", bottom: -80, left: -80, pointerEvents: "none" }} />

        {/* LEFT */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{
            display: "inline-block",
            background: "rgba(206,106,108,0.2)",
            border: "1px solid rgba(206,106,108,0.35)",
            color: "var(--accent)",
            padding: "7px 16px", borderRadius: 999,
            fontWeight: 700, fontSize: 13, letterSpacing: "0.5px",
            marginBottom: 24,
          }}>
            DRIVE WITH MAXXXY
          </div>

          <h2 style={{ color: "var{--navy}", fontSize: 52, lineHeight: 1.15, fontWeight: 800, letterSpacing: "-1px", margin: "0 0 18px" }}>
            Turn Your Car Into<br />
            <span style={{ color: "var(--accent)" }}>Daily Earnings</span>
          </h2>

          <p style={{ color: "#94A3B8", fontSize: 17, lineHeight: 1.8, maxWidth: 500, margin: "0 0 36px" }}>
            Join Maxxxy and earn on your own schedule. Access ride requests instantly, track payments in real time and grow with a platform built for drivers.
          </p>

          {/* Perks */}
          <div style={{ display: "flex", gap: 28, marginBottom: 36 }}>
            {perks.map(({ icon: Icon, label, desc }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={18} color="var(--accent)" />
                </div>
                <div>
                  <div style={{ color: "var(--navy)", fontWeight: 600, fontSize: 14 }}>{label}</div>
                  <div style={{ color: "#64748B", fontSize: 13 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <Link href="/register?type=driver">
            <button style={{
              background: "var(--accent)", color: "#fff", border: "none",
              padding: "16px 32px", borderRadius: 12, fontSize: 15, fontWeight: 700,
              cursor: "pointer", boxShadow: "0 8px 24px rgba(206,106,108,0.35)",
            }}>
              Register as Driver
            </button>
          </Link>
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", position: "relative", zIndex: 2 }}>
          <Image src={driverBanner} alt="Driver Partner" width={420} height={360} style={{ objectFit: "contain" }} />
        </div>
      </div>
    </section>
  );
}
