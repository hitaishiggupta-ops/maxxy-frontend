"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import mini     from "@/assets/home/mini.jpg";
import economy  from "@/assets/home/economy.jpg";
import business from "@/assets/home/business.jpg";
import luxury   from "@/assets/home/luxury.jpg";
import {
  MapPin, Navigation, Zap, Users,
  Briefcase, Star, Check, ArrowRight, X,
} from "lucide-react";

const RIDES = [
  {
    id: 1, name: "Mini", image: mini,
    icon: Zap, accent: "#4F86C6",
    tag: "Most Popular",
    features: ["Budget friendly rides", "Perfect for daily travel", "Up to 4 passengers"],
  },
  {
    id: 2, name: "Economy", image: economy,
    icon: Users, accent: "#8E7CC3",
    tag: "Best Value",
    features: ["Extra comfort", "Spacious seating", "Ideal for city trips"],
  },
  {
    id: 3, name: "Business", image: business,
    icon: Briefcase, accent: "var(--accent)",
    tag: "Corporate",
    features: ["Premium vehicles", "Professional drivers", "Corporate travel"],
  },
  {
    id: 4, name: "Luxury", image: luxury,
    icon: Star, accent: "#3A8523",
    tag: "Top Class",
    features: ["Luxury experience", "Top-rated chauffeurs", "VIP comfort"],
  },
];

export default function RideOptionsPage() {
  const { user }    = useAuth();
  const router      = useRouter();
  const [pickup, setPickup]           = useState("");
  const [drop,   setDrop]             = useState("");
  const [showModal, setShowModal]     = useState(false);
  const [selected,  setSelected]      = useState(null);

  useEffect(() => {
    setPickup(localStorage.getItem("pickup") || "");
    setDrop(localStorage.getItem("drop")     || "");
  }, []);

  const handleSelect = (ride) => {
    if (!user) { setSelected(ride); setShowModal(true); return; }
    router.push("/dashboard/book-ride");
  };

  return (
    <>
      {/*  MAIN LAYOUT  */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 460px",
        gap: 24,
        padding: "32px 40px",
        background: "#F8FAFC",
        minHeight: "100vh",
        filter: showModal ? "blur(4px)" : "none",
        transition: "filter 0.2s",
      }}>

        {/*  LEFT  */}
        <div>

          {/* Trip summary card */}
          <div style={{
            background: "var(--accent-light)",
            borderRadius: 20,
            padding: "22px 26px",
            marginBottom: 28,
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{ position:"absolute", width:200, height:200, borderRadius:"50%", background:"rgba(206,106,108,0.08)", top:-60, right:-40, pointerEvents:"none" }}/>
            <div style={{ fontSize:12, color:"#94A3B8", fontWeight:700, textTransform:"uppercase", letterSpacing:"1px", marginBottom:16, position:"relative", zIndex:1 }}>
              Your Trip
            </div>
            <div style={{ display:"flex", gap:14, position:"relative", zIndex:1 }}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, paddingTop:3 }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:"#22C55E", flexShrink:0 }}/>
                <div style={{ width:1.5, flex:1, background:"#9da9ba", minHeight:20 }}/>
                <div style={{ width:10, height:10, borderRadius:"50%", background:"var(--accent)", flexShrink:0 }}/>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:11, color:"#94A3B8", fontWeight:600, textTransform:"uppercase", marginBottom:4 }}>Pickup</div>
                  <div style={{ fontSize:14, color:"var(--navy)", fontWeight:500, lineHeight:1.4 }}>
                    {pickup || "Not set"}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize:11, color:"#94A3B8", fontWeight:600, textTransform:"uppercase", marginBottom:4 }}>Drop</div>
                  <div style={{ fontSize:14, color:"var(--navy)", fontWeight:500, lineHeight:1.4 }}>
                    {drop || "Not set"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Heading */}
          <div style={{ marginBottom:22 }}>
            <h2 style={{ margin:"0 0 4px", fontSize:26, fontWeight:800, color:"var(--navy)", letterSpacing:"-0.5px" }}>
              Choose a Ride
            </h2>
            <p style={{ margin:0, fontSize:14, color:"var(--text-muted)" }}>
              Pick the vehicle that fits your journey
            </p>
          </div>

          {/* Ride cards */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {RIDES.map(ride => {
              const Icon = ride.icon;
              return (
                <div
                  key={ride.id}
                  style={{
                    display:"flex", alignItems:"center", gap:20,
                    background:"#fff", borderRadius:18, padding:"18px 20px",
                    border:"1px solid #F1F5F9",
                    boxShadow:"0 4px 20px rgba(16,24,40,0.05)",
                    transition:"all 0.25s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 12px 32px rgba(16,24,40,0.1)"; e.currentTarget.style.borderColor=ride.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="0 4px 20px rgba(16,24,40,0.05)"; e.currentTarget.style.borderColor="#F1F5F9"; }}
                >
                  {/* Image */}
                  <div style={{ position:"relative", borderRadius:14, overflow:"hidden", flexShrink:0 }}>
                    <Image src={ride.image} alt={ride.name} width={130} height={88} style={{ objectFit:"cover", display:"block" }}/>
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 60%)" }}/>
                    <div style={{ position:"absolute", bottom:8, left:10, fontSize:11, fontWeight:700, color:"#fff", background:"rgba(0,0,0,0.35)", backdropFilter:"blur(4px)", padding:"3px 8px", borderRadius:999 }}>
                      {ride.tag}
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                      <div style={{ width:32, height:32, borderRadius:9, background:`${ride.accent}15`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <Icon size={16} color={ride.accent}/>
                      </div>
                      <h3 style={{ margin:0, fontSize:18, fontWeight:800, color:"var(--navy)" }}>{ride.name}</h3>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                      {ride.features.map((f,i) => (
                        <div key={i} style={{ display:"flex", alignItems:"center", gap:7 }}>
                          <div style={{ width:16, height:16, borderRadius:"50%", background:`${ride.accent}15`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                            <Check size={10} color={ride.accent}/>
                          </div>
                          <span style={{ fontSize:13, color:"#64748B" }}>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <button
                    onClick={() => handleSelect(ride)}
                    style={{
                      flexShrink:0,
                      display:"flex", alignItems:"center", gap:8,
                      padding:"12px 20px",
                      background:"var(--navy)", color:"#fff",
                      border:"none", borderRadius:12,
                      fontSize:14, fontWeight:700, cursor:"pointer",
                      transition:"background 0.2s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background=ride.accent}
                    onMouseLeave={e => e.currentTarget.style.background="var(--navy)"}
                  >
                    Select <ArrowRight size={16}/>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/*  RIGHT — Map  */}
        {/* RIGHT MAP */}

        <div
          style={{
            background:
              "#fff",

            borderRadius:
              "20px",

            overflow:
              "hidden",

            height:
              "850px",

            boxShadow:
              "0 4px 15px rgba(0,0,0,.08)",
          }}
        >

          <iframe
            title="map"
            width="100%"
            height="100%"
            src="https://www.openstreetmap.org/export/embed.html"
            style={{
              border:
                "none",
            }}
          />

        </div>

      </div>

      {/*  LOGIN MODAL  */}
      {showModal && (
        <div style={{
          position:"fixed", inset:0,
          background:"rgba(0,0,0,0.5)",
          display:"flex", alignItems:"center", justifyContent:"center",
          zIndex:9999, padding:20,
        }}>
          <div style={{
            background:"#fff", borderRadius:24, overflow:"hidden",
            width:"100%", maxWidth:420,
            boxShadow:"0 24px 60px rgba(0,0,0,0.2)",
          }}>
            {/* Modal header */}
            <div style={{ background:"var(--navy)", padding:"28px 28px 24px", position:"relative" }}>
              <div style={{ position:"absolute", width:160, height:160, borderRadius:"50%", background:"rgba(206,106,108,0.1)", top:-40, right:-40 }}/>
              <button
                onClick={() => setShowModal(false)}
                style={{ position:"absolute", top:16, right:16, background:"rgba(255,255,255,0.1)", border:"none", borderRadius:8, width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff" }}
              >
                <X size={16}/>
              </button>
              <div style={{ width:52, height:52, borderRadius:15, background:"rgba(206,106,108,0.2)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14, position:"relative", zIndex:1 }}>
                {selected && (() => { const Icon = selected.icon; return <Icon size={24} color="var(--accent)"/>; })()}
              </div>
              <h2 style={{ margin:"0 0 6px", color:"#fff", fontSize:21, fontWeight:800, position:"relative", zIndex:1 }}>
                Almost there!
              </h2>
              <p style={{ margin:0, color:"#94A3B8", fontSize:14, lineHeight:1.6, position:"relative", zIndex:1 }}>
                Sign in to book your <strong style={{ color:"#fff" }}>{selected?.name}</strong> ride and access tracking, payments and history.
              </p>
            </div>

            {/* Modal body */}
            <div style={{ padding:"24px 28px 28px" }}>
              {/* Route recap */}
              <div style={{ background:"#F8FAFC", borderRadius:14, padding:"14px 16px", marginBottom:22 }}>
                <div style={{ display:"flex", gap:8, marginBottom:8 }}>
                  <MapPin size={14} color="#22C55E" style={{ flexShrink:0, marginTop:2 }}/>
                  <span style={{ fontSize:13, color:"#374151", lineHeight:1.4 }}>{pickup}</span>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <Navigation size={14} color="var(--accent)" style={{ flexShrink:0, marginTop:2 }}/>
                  <span style={{ fontSize:13, color:"#374151", lineHeight:1.4 }}>{drop}</span>
                </div>
              </div>

              <div style={{ display:"flex", gap:12, marginBottom:12 }}>
                <button
                  onClick={() => router.push("/login-otp")}
                  style={{ flex:1, padding:"14px", background:"var(--navy)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor:"pointer" }}
                >
                  Login
                </button>
                <button
                  onClick={() => router.push("/register")}
                  style={{ flex:1, padding:"14px", background:"var(--accent)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor:"pointer" }}
                >
                  Register
                </button>
              </div>

              <button
                onClick={() => setShowModal(false)}
                style={{ width:"100%", padding:"13px", background:"transparent", color:"#64748B", border:"1.5px solid #E2E8F0", borderRadius:12, fontSize:14, fontWeight:600, cursor:"pointer" }}
              >
                Browse more options
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}