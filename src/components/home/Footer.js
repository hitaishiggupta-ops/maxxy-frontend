"use client";

import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

const contactItems = [
  { icon: Mail, text: "support@maxxxy.com" },
  { icon: Phone, text: "+91 XXXXX XXXXX" },
  { icon: MapPin, text: "Jodhpur, Rajasthan, India" },
];

export default function Footer() {
  return (
    <footer style={{ background: "var(--sky)", color: "#94A3B8" }}>

      <div style={{ padding: "72px 8%", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1.5fr", gap: 48 }}>

        {/* Brand */}
        <div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#fff", letterSpacing: "-0.5px", marginBottom: 16 }}>
            MAXXXY <span style={{ color: "var(--accent)" }}>RIDES</span>
          </div>
          <p style={{ color: "var(--navy)", lineHeight: 1.9, maxWidth: 340, fontSize: 15 }}>
            Safe, reliable and affordable transportation designed for modern travelers. Seamless booking with verified drivers and real-time tracking.
          </p>
        </div>

        {/* Company */}
        <div>
          <h4 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: "0 0 20px", letterSpacing: "0.5px" }}>Company</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { href: "/", label: "Home" },
              { href: "/about", label: "About" },
              { href: "/#services", label: "Services" },
              { href: "/#contact", label: "Contact" },
            ].map(({ href, label }) => (
              <Link key={label} href={href} style={{ color: "var(--navy)", textDecoration: "none", fontSize: 15, transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#fff"}
                onMouseLeave={e => e.currentTarget.style.color = "var(--navy)"}>
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Ride Categories */}
        <div>
          <h4 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: "0 0 20px", letterSpacing: "0.5px" }}>Ride Types</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["Mini", "Economy", "Business", "Luxury"].map(cat => (
              <span key={cat} style={{ color: "var(--navy)", fontSize: 15 }}>{cat}</span>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: "0 0 20px", letterSpacing: "0.5px" }}>Contact</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {contactItems.map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={16} color="var(--accent)" />
                </div>
                <span style={{ color: "var(--navy)", fontSize: 14 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "22px 8%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <p style={{ color: "#475569", margin: 0, fontSize: 14 }}>© 2026 Maxxxy Rides. All Rights Reserved.</p>
        <p style={{ color: "#475569", margin: 0, fontSize: 14 }}>Built for safe and smarter mobility.</p>
      </div>
    </footer>
  );
}
