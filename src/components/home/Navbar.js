"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "@/assets/logo.png";

export default function Navbar() {
  return (
    <nav style={{
      height: "72px",
      background: "var(--sky)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "0 8%",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      boxShadow: "0 1px 0 rgba(255,255,255,0.06)",
    }}>
      <Image src={logo} alt="Maxxxy" width={110} height={50} style={{ objectFit: "contain" }} />

      <div style={{ display: "flex", gap: "32px", alignItems: "center" }}>
        {[
          { href: "/", label: "Home" },
          { href: "/#services", label: "Services" },
          { href: "/#contact", label: "Contact" },
          { href: "/about", label: "About" },
        ].map(({ href, label }) => (
          <a key={label} href={href} style={{
            color: "#fff", textDecoration: "none",
            fontSize: "15px", fontWeight: "500",
          }}>
            {label}
          </a>
        ))}

        <Link href="/login-otp">
          <button style={{
            background: "transparent", color: "#fff",
            border: "1.5px solid rgba(255,255,255,0.25)",
            padding: "10px 22px", borderRadius: "10px",
            fontWeight: "600", cursor: "pointer", fontSize: "14px",
          }}>Login</button>
        </Link>

        <Link href="/register">
          <button style={{
            background: "var(--accent)", color: "#fff",
            border: "none", padding: "10px 22px", borderRadius: "10px",
            fontWeight: "600", cursor: "pointer", fontSize: "14px",
            boxShadow: "0 4px 14px rgba(206,106,108,0.35)",
          }}>Register</button>
        </Link>
      </div>
    </nav>
  );
}
