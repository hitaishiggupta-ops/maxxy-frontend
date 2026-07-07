"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { MapPin, Navigation, ArrowRight, Star } from "lucide-react";

import heroCar from "@/assets/home/hero-car.jpg";
import heroCar2 from "@/assets/home/hero-car2.jpg";
import driverBanner from "@/assets/home/driver-banner.jpg";
import heroCar3 from "@/assets/home/hero-car3.jpg";
import heroCar4 from "@/assets/home/hero-car4.jpg";

export default function HeroSection() {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState(null);

  const searchLocation = async (query, type) => {
    if (!query || query.length < 2) return;
    try {
      const res = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: { q: query, format: "json", countrycodes: "in", limit: 5 },
      });
      type === "pickup" ? setPickupSuggestions(res.data) : setDropSuggestions(res.data);
    } catch (e) { console.log(e); }
  };

  useEffect(() => {
    if (pickupQuery.length < 2) { setPickupSuggestions([]); return; }
    const t = setTimeout(() => searchLocation(pickupQuery, "pickup"), 300);
    return () => clearTimeout(t);
  }, [pickupQuery]);

  useEffect(() => {
    if (dropQuery.length < 2) { setDropSuggestions([]); return; }
    const t = setTimeout(() => searchLocation(dropQuery, "drop"), 300);
    return () => clearTimeout(t);
  }, [dropQuery]);

  const handleFindFare = () => {
    if (!pickup || !drop) { alert("Please select both pickup and drop locations"); return; }
    localStorage.setItem("pickup", pickup);
    localStorage.setItem("drop", drop);
    router.push("/ride-options");
  };

  const dropdownStyle = {
    position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0,
    background: "#fff", borderRadius: 12, border: "1px solid #E2E8F0",
    boxShadow: "0 16px 40px rgba(16,24,40,0.12)", zIndex: 50,
    overflow: "hidden", maxHeight: 220, overflowY: "auto",
  };

  /* grayscale style applied to all collage images */
  const bwImg = {
    objectFit: "cover",
    display: "block",
    filter: "grayscale(100%) contrast(1.05) brightness(0.96)",
    transition: "filter 0.5s ease",
  };

  return (
    <section
      id="booking"
      style={{
        minHeight: "90vh",
        background: "linear-gradient(160deg, #F0F4F8 0%, #ffffff 55%, #F8F0EE 100%)",
        display: "flex",
        alignItems: "center",
        padding: "0px 8% 0px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle dot texture */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#CBD5E133 1px, transparent 1px)", backgroundSize: "28px 28px", pointerEvents: "none" }} />

      {/* Accent blob top-right */}
      <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "rgba(206,106,108,0.06)", top: -180, right: -100, pointerEvents: "none" }} />

      {/* Accent blob bottom-left */}
      <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", background: "rgba(27,48,73,0.04)", bottom: -100, left: -80, pointerEvents: "none" }} />

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 80,
        alignItems: "center",
        width: "100%",
        maxWidth: 1400,
        margin: "0 auto",
        position: "relative",
        zIndex: 2,
      }}>

        {/* ───── LEFT — FORM ───── */}
        <div>

          {/* Eyebrow badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "#FFF1EE",
            border: "1px solid rgba(206,106,108,0.25)",
            color: "var(--accent)",
            padding: "8px 16px", borderRadius: 999,
            fontSize: 13, fontWeight: 700, letterSpacing: "0.3px",
            marginBottom: 28,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", display: "inline-block" }} />
            India's Trusted Ride Platform
          </div>

          <h1 style={{
            fontSize: 64, lineHeight: 1.08, fontWeight: 800,
            color: "var(--navy)", letterSpacing: "-2px",
            margin: "0 0 18px",
          }}>
            Your ride,<br />
            <span style={{ color: "var(--accent)" }}>on demand.</span>
          </h1>

          <p style={{ color: "#64748B", fontSize: 17, lineHeight: 1.8, margin: "0 0 36px", maxWidth: 460 }}>
            Safe, verified drivers. Transparent fares.<br />
            Book in seconds, track in real time.
          </p>

          {/* ── Booking card ── */}
          <div style={{
            background: "#fff",
            borderRadius: 20,
            padding: "28px",
            boxShadow: "0 8px 40px rgba(27,48,73,0.10), 0 1px 0 rgba(0,0,0,0.04)",
            border: "1px solid rgba(16,24,40,0.06)",
          }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#94A3B8", letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 14px" }}>
              WHERE TO?
            </p>

            {/* Pickup */}
            <div style={{ position: "relative", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", background: "#F8FAFC", border: `2px solid ${activeInput === "pickup" ? "var(--navy)" : "#E2E8F0"}`, borderRadius: 12, transition: "border-color 0.2s" }}>
                <div style={{ padding: "0 14px" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 0 3px #dcfce7" }} />
                </div>
                <input
                  placeholder="Pickup location"
                  value={pickup}
                  onFocus={() => setActiveInput("pickup")}
                  onBlur={() => setTimeout(() => setActiveInput(null), 150)}
                  onChange={(e) => { setPickup(e.target.value); setPickupQuery(e.target.value); }}
                  style={{ flex: 1, padding: "15px 0", border: "none", background: "transparent", fontSize: 15, color: "#0F172A", outline: "none", fontFamily: "inherit" }}
                />
                {pickup && <button onClick={() => { setPickup(""); setPickupQuery(""); setPickupSuggestions([]); }} style={{ padding: "0 14px", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 18 }}>×</button>}
              </div>
              {pickupSuggestions.length > 0 && activeInput === "pickup" && (
                <div style={dropdownStyle}>
                  {pickupSuggestions.map((loc) => (
                    <div key={loc.place_id}
                      onMouseDown={() => { setPickup(loc.display_name); setPickupSuggestions([]); }}
                      style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #F1F5F9" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                    >
                      <MapPin size={14} color="#22C55E" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{loc.display_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Connector dots */}
            <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingLeft: 17, marginBottom: 8 }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: "#CBD5E1" }} />)}
            </div>

            {/* Drop */}
            <div style={{ position: "relative", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", background: "#F8FAFC", border: `2px solid ${activeInput === "drop" ? "var(--navy)" : "#E2E8F0"}`, borderRadius: 12, transition: "border-color 0.2s" }}>
                <div style={{ padding: "0 14px" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--accent)", boxShadow: "0 0 0 3px var(--accent-light)" }} />
                </div>
                <input
                  placeholder="Drop location"
                  value={drop}
                  onFocus={() => setActiveInput("drop")}
                  onBlur={() => setTimeout(() => setActiveInput(null), 150)}
                  onChange={(e) => { setDrop(e.target.value); setDropQuery(e.target.value); }}
                  style={{ flex: 1, padding: "15px 0", border: "none", background: "transparent", fontSize: 15, color: "#0F172A", outline: "none", fontFamily: "inherit" }}
                />
                {drop && <button onClick={() => { setDrop(""); setDropQuery(""); setDropSuggestions([]); }} style={{ padding: "0 14px", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 18 }}>×</button>}
              </div>
              {dropSuggestions.length > 0 && activeInput === "drop" && (
                <div style={dropdownStyle}>
                  {dropSuggestions.map((loc) => (
                    <div key={loc.place_id}
                      onMouseDown={() => { setDrop(loc.display_name); setDropSuggestions([]); }}
                      style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #F1F5F9" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                    >
                      <Navigation size={14} color="var(--navy)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{loc.display_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleFindFare}
              style={{ width: "100%", padding: "17px", background: "var(--navy)", color: "#fff", border: "none", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, letterSpacing: "0.2px", transition: "background 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--accent)"}
              onMouseLeave={e => e.currentTarget.style.background = "var(--navy)"}
            >
              See Ride Options <ArrowRight size={18} />
            </button>

            <div style={{ textAlign: "center", marginTop: 14 }}>
              <Link href="/login" style={{ fontSize: 13, color: "#94A3B8", textDecoration: "none", fontWeight: 500 }}>
                Have an account? <span style={{ color: "var(--accent)", fontWeight: 700 }}>Login</span>
              </Link>
            </div>
          </div>

          {/* Stats row */}
          {/* <div style={{ display: "flex", marginTop: 36, paddingTop: 32, borderTop: "1px solid #E2E8F0" }}>
            {[
              { value: "50K+", label: "Happy Riders" },
              { value: "1000+", label: "Verified Drivers" },
              { value: "24/7", label: "Support" },
            ].map((stat, i) => (
              <div key={i} style={{ paddingRight: 32, marginRight: 32, borderRight: i < 2 ? "1px solid #E2E8F0" : "none" }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>{stat.value}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4, fontWeight: 500 }}>{stat.label}</div>
              </div>
            ))}
          </div> */}
        </div>

        {/* ───── RIGHT — B&W COLLAGE ───── */}
        <div style={{ position: "relative", height: 620 }}>

          {/* Vertical accent line */}
          <div style={{
            position: "absolute", left: -24, top: 60, bottom: 60,
            width: 3, borderRadius: 99,
            background: "linear-gradient(to bottom, transparent, var(--accent), transparent)",
            opacity: 0.4,
          }} />

          {/* ── Image 1 — large, left, tall ── */}
          <div style={{
            position: "absolute",
            left: 0, top: 0,
            width: "52%", height: "70%",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(16,24,40,0.18)",
            zIndex: 2,
          }}
            onMouseEnter={e => e.currentTarget.querySelector("img").style.filter = "grayscale(0%) contrast(1.05)"}
            onMouseLeave={e => e.currentTarget.querySelector("img").style.filter = "grayscale(100%) contrast(1.05) brightness(0.96)"}
          >
            <Image src={heroCar} alt="Ride" fill style={{ ...bwImg }} />
            {/* Thin accent border bottom */}
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: "var(--accent)" }} />
          </div>

          {/* ── Image 2 — top right ── */}
          <div style={{
            position: "absolute",
            right: 0, top: 0,
            width: "44%", height: "48%",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 12px 40px rgba(16,24,40,0.14)",
            zIndex: 2,
          }}
            onMouseEnter={e => e.currentTarget.querySelector("img").style.filter = "grayscale(0%) contrast(1.05)"}
            onMouseLeave={e => e.currentTarget.querySelector("img").style.filter = "grayscale(100%) contrast(1.05) brightness(0.96)"}
          >
            <Image src={heroCar2} alt="Luxury" fill style={{ ...bwImg }} />
          </div>

          {/* ── Image 3 — bottom right ── */}
          <div style={{
            position: "absolute",
            right: 0, bottom: 0,
            width: "44%", height: "46%",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 12px 40px rgba(16,24,40,0.14)",
            zIndex: 2,
          }}
            onMouseEnter={e => e.currentTarget.querySelector("img").style.filter = "grayscale(0%) contrast(1.05)"}
            onMouseLeave={e => e.currentTarget.querySelector("img").style.filter = "grayscale(100%) contrast(1.05) brightness(0.96)"}
          >
            <Image src={heroCar3} alt="Business" fill style={{ ...bwImg }} />
          </div>

          {/* ── Image 4 — bottom left, overlaps image 1 ── */}
          <div style={{
            position: "absolute",
            left: 0, bottom: 0,
            width: "46%", height: "33%",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 12px 40px rgba(16,24,40,0.14)",
            zIndex: 3,
            border: "3px solid #fff",
          }}
            onMouseEnter={e => e.currentTarget.querySelector("img").style.filter = "grayscale(0%) contrast(1.05)"}
            onMouseLeave={e => e.currentTarget.querySelector("img").style.filter = "grayscale(100%) contrast(1.05) brightness(0.96)"}
          >
            <Image src={heroCar4} alt="Booking" fill style={{ ...bwImg }} />
          </div>

          {/* ── Floating "Driver nearby" card ── */}
          <div style={{
            position: "absolute",
            left: "50%", top: "58%",
            transform: "translate(-50%, -50%)",
            zIndex: 10,
            background: "#fff",
            borderRadius: 16,
            padding: "14px 18px",
            display: "flex", alignItems: "center", gap: 12,
            boxShadow: "0 12px 32px rgba(16,24,40,0.16)",
            border: "1px solid #F1F5F9",
            minWidth: 200,
          }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--accent-light)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <MapPin size={18} color="var(--accent)" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)" }}>Driver nearby</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>Arrives in ~3 min</div>
            </div>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", marginLeft: 4 }} />
          </div>

          {/* ── Rating badge ── */}
          <div style={{
            position: "absolute",
            right: 12, top: "52%",
            zIndex: 10,
            background: "var(--navy)",
            borderRadius: 14,
            padding: "10px 14px",
            display: "flex", alignItems: "center", gap: 6,
            boxShadow: "0 8px 24px rgba(27,48,73,0.25)",
          }}>
            <Star size={14} color="#FBBF24" fill="#FBBF24" />
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>4.9</span>
            <span style={{ color: "#64748B", fontSize: 12 }}>rating</span>
          </div>

          {/* ── Decorative square accent ── */}
          <div style={{
            position: "absolute",
            right: -16, bottom: 80,
            width: 60, height: 60,
            borderRadius: 14,
            background: "var(--accent)",
            opacity: 0.12,
            zIndex: 0,
          }} />
          <div style={{
            position: "absolute",
            left: 30, top: -16,
            width: 40, height: 40,
            borderRadius: 10,
            background: "var(--navy)",
            opacity: 0.07,
            zIndex: 0,
          }} />
        </div>

      </div>
    </section>
  );
}