"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { createRide, calculateFare } from "@/services/rideService";
import { getVehicleCategories } from "@/services/vehicleService";
import { MapPin, Navigation, Calendar, Clock, ChevronRight, X, Users, Briefcase, Star, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

const CATEGORY_META = {
  Mini: {
    icon: Zap,
    color: "#4F86C6",
    features: ["Budget friendly", "Up to 4 passengers", "Perfect for daily travel"],
  },
  Economy: {
    icon: Users,
    color: "#8E7CC3",
    features: ["Extra comfort", "Spacious seating", "Ideal for city trips"],
  },
  Business: {
    icon: Briefcase,
    color: "#CE6A6C",
    features: ["Premium vehicles", "Professional drivers", "Corporate travel"],
  },
  Luxury: {
    icon: Star,
    color: "#3A8523",
    features: ["Luxury experience", "Top-rated chauffeurs", "VIP comfort"],
  },
};

export default function BookRidePage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1=location, 2=category, 3=confirm
  const [form, setForm] = useState({
    pickup_address: "",
    pickup_manual_address: "",
    drop_address: "",
    drop_manual_address: "",
    pickup_latitude: "",
    pickup_longitude: "",
    drop_latitude: "",
    drop_longitude: "",
    ride_date: "",
    ride_time: "",
  });

  const [pickupQuery, setPickupQuery] = useState("");
  const [dropQuery, setDropQuery] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState(null);

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [fareEstimates, setFareEstimates] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch vehicle categories
  useEffect(() => {
    getVehicleCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(console.log);
  }, []);

  // Location search debounce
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
    const t = setTimeout(() => searchLocation(pickupQuery, "pickup"), 350);
    return () => clearTimeout(t);
  }, [pickupQuery]);

  useEffect(() => {
    if (dropQuery.length < 2) { setDropSuggestions([]); return; }
    const t = setTimeout(() => searchLocation(dropQuery, "drop"), 350);
    return () => clearTimeout(t);
  }, [dropQuery]);
  useEffect(() => {
    if (
      form.pickup_latitude &&
      form.drop_latitude &&
      categories.length
    ) {
      fetchAllFares();
    }
  }, [
    form.pickup_latitude,
    form.drop_latitude,
    categories,
  ]);

  const fetchAllFares = async () => {
    try {
      const estimates = {};
      for (const category of categories) {
        const res = await calculateFare({
          pickup_latitude: form.pickup_latitude,
          pickup_longitude: form.pickup_longitude,
          drop_latitude: form.drop_latitude,
          drop_longitude: form.drop_longitude,
          price_per_km: category.price_per_km,
        });
        estimates[category.id] = res.data;
      }
      setFareEstimates(estimates);
    } catch (err) {
      console.log(err);
    }
  };

  const handleBookRide = async () => {
    if (!form.ride_date || !form.ride_time) {
      alert("Please select ride date and time");
      return;
    }
    try {
      setLoading(true);
      const selectedFare = fareEstimates[selectedCategory.id];
      const payload = {
        ...form,
        pickup_address: form.pickup_manual_address
          ? `${form.pickup_address} — ${form.pickup_manual_address}`
          : form.pickup_address,
        drop_address: form.drop_manual_address
          ? `${form.drop_address} — ${form.drop_manual_address}`
          : form.drop_address,
        distance: selectedFare.distance,

        estimated_fare: selectedFare.fare,
        vehicle_category_id: selectedCategory?.id,
        pickup_area_id: 1,
        drop_area_id: 1,
      };
      await createRide(payload);

      router.push("/dashboard/my-rides");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to book ride");
    } finally {
      setLoading(false);
    }
  };

  const canProceedToCategories =
    form.pickup_latitude && form.drop_latitude;

  const inputStyle = (focused) => ({
    flex: 1,
    padding: "15px 0",
    border: "none",
    background: "transparent",
    fontSize: 15,
    color: "#0F172A",
    outline: "none",
    fontFamily: "inherit",
  });

  const fieldWrapStyle = (name) => ({
    display: "flex",
    alignItems: "center",
    background: "#F8FAFC",
    border: `2px solid ${activeInput === name ? "var(--navy)" : "#E2E8F0"}`,
    borderRadius: 12,
    transition: "border-color 0.2s",
    overflow: "hidden",
  });

  const labelStyle = {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#374151",
    marginBottom: 8,
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>

          {/* Page header */}
          <div className="page-header">
            <div>
              <div className="page-title">Book a Ride</div>
              <div className="page-subtitle">Enter your route and choose your preferred vehicle</div>
            </div>
          </div>

          {/* Progress steps */}
          <div style={{ display: "flex", alignItems: "center", marginBottom: 32 }}>
            {["Locations", "Choose Ride", "Confirm"].map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%",
                    background: step > i + 1 ? "var(--navy)" : step === i + 1 ? "var(--accent)" : "#E2E8F0",
                    color: step >= i + 1 ? "#fff" : "#94A3B8",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700,
                    transition: "all 0.3s",
                  }}>
                    {step > i + 1 ? "✓" : i + 1}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: step === i + 1 ? "var(--navy)" : "#94A3B8" }}>{s}</span>
                </div>
                {i < 2 && <div style={{ width: 40, height: 1, background: step > i + 1 ? "var(--navy)" : "#E2E8F0", margin: "0 12px", transition: "background 0.3s" }} />}
              </div>
            ))}
          </div>

          {/* ─ STEP 1: LOCATIONS ─ */}
          {step === 1 && (
            <div style={{ background: "#fff", borderRadius: 20, padding: "32px", border: "1px solid #F1F5F9", boxShadow: "0 4px 24px rgba(16,24,40,0.04)" }}>

              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--navy)", margin: "0 0 24px" }}>
                Where are you going?
              </h3>

              {/* PICKUP */}
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Pickup Location</label>
                <div style={{ position: "relative" }}>
                  <div style={fieldWrapStyle("pickup")}>
                    <div style={{ padding: "0 14px" }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 0 3px #dcfce7" }} />
                    </div>
                    <input
                      placeholder="Search pickup area / landmark"
                      value={form.pickup_address}
                      onFocus={() => setActiveInput("pickup")}
                      onBlur={() => setTimeout(() => setActiveInput(null), 150)}
                      onChange={(e) => { setForm({ ...form, pickup_address: e.target.value, pickup_latitude: "", pickup_longitude: "" }); setPickupQuery(e.target.value); }}
                      style={inputStyle("pickup")}
                    />
                    {form.pickup_address && (
                      <button onClick={() => { setForm({ ...form, pickup_address: "", pickup_latitude: "", pickup_longitude: "" }); setPickupSuggestions([]); }} style={{ padding: "0 14px", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 20 }}>×</button>
                    )}
                  </div>

                  {pickupSuggestions.length > 0 && activeInput === "pickup" && (
                    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "#fff", borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 16px 40px rgba(16,24,40,0.12)", zIndex: 50, overflow: "hidden" }}>
                      {pickupSuggestions.map((loc) => (
                        <div key={loc.place_id}
                          onMouseDown={() => { setForm({ ...form, pickup_address: loc.display_name, pickup_latitude: loc.lat, pickup_longitude: loc.lon }); setPickupSuggestions([]); }}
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

                {/* Manual address
                <input
                  placeholder="House / flat no., building name, street (optional)"
                  value={form.pickup_manual_address}
                  onChange={(e) => setForm({ ...form, pickup_manual_address: e.target.value })}
                  style={{ width: "100%", marginTop: 10, padding: "12px 16px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box", color: "#374151" }}
                /> */}
              </div>

              {/* Connector dots */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingLeft: 18, marginBottom: 12 }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "#CBD5E1" }} />)}
              </div>

              {/* DROP */}
              <div style={{ marginBottom: 28 }}>
                <label style={labelStyle}>Drop Location</label>
                <div style={{ position: "relative" }}>
                  <div style={fieldWrapStyle("drop")}>
                    <div style={{ padding: "0 14px" }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--accent)", boxShadow: "0 0 0 3px var(--accent-light)" }} />
                    </div>
                    <input
                      placeholder="Search drop area / landmark"
                      value={form.drop_address}
                      onFocus={() => setActiveInput("drop")}
                      onBlur={() => setTimeout(() => setActiveInput(null), 150)}
                      onChange={(e) => { setForm({ ...form, drop_address: e.target.value, drop_latitude: "", drop_longitude: "" }); setDropQuery(e.target.value); }}
                      style={inputStyle("drop")}
                    />
                    {form.drop_address && (
                      <button onClick={() => { setForm({ ...form, drop_address: "", drop_latitude: "", drop_longitude: "" }); setDropSuggestions([]); }} style={{ padding: "0 14px", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 20 }}>×</button>
                    )}
                  </div>

                  {dropSuggestions.length > 0 && activeInput === "drop" && (
                    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "#fff", borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 16px 40px rgba(16,24,40,0.12)", zIndex: 50, overflow: "hidden" }}>
                      {dropSuggestions.map((loc) => (
                        <div key={loc.place_id}
                          onMouseDown={() => { setForm({ ...form, drop_address: loc.display_name, drop_latitude: loc.lat, drop_longitude: loc.lon }); setDropSuggestions([]); }}
                          style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #F1F5F9" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                          onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                        >
                          <Navigation size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{loc.display_name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* <input
                  placeholder="House / flat no., building name, street (optional)"
                  value={form.drop_manual_address}
                  onChange={(e) => setForm({ ...form, drop_manual_address: e.target.value })}
                  style={{ width: "100%", marginTop: 10, padding: "12px 16px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box", color: "#374151" }}
                /> */}
              </div>



              <button
                disabled={!canProceedToCategories}
                onClick={() => setStep(2)}
                style={{
                  width: "100%", padding: "16px",
                  background: canProceedToCategories ? "var(--navy)" : "#E2E8F0",
                  color: canProceedToCategories ? "#fff" : "#94A3B8",
                  border: "none", borderRadius: 12,
                  fontSize: 15, fontWeight: 700,
                  cursor: canProceedToCategories ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                {canProceedToCategories ? "Choose Your Ride" : "Select both locations to continue"}
                {canProceedToCategories && <ChevronRight size={18} />}
              </button>
            </div>
          )}

          {/* ─ STEP 2: CATEGORY ─ */}
          {step === 2 && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button onClick={() => setStep(1)} style={{ background: "#F1F5F9", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--navy)" }}>← Back</button>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "var(--navy)" }}>Choose your ride type</h3>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>Fares are calculated based on distance</p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {categories.map((cat) => {
                  const meta = CATEGORY_META[cat.name] || CATEGORY_META["Mini"];
                  const Icon = meta.icon;
                  const isSelected = selectedCategory?.id === cat.id;

                  return (
                    <div
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        background: "#fff",
                        border: `2px solid ${isSelected ? "var(--navy)" : "#F1F5F9"}`,
                        borderRadius: 16,
                        padding: "22px 20px",
                        cursor: "pointer",
                        boxShadow: isSelected ? "0 8px 32px rgba(27,48,73,0.12)" : "0 2px 12px rgba(16,24,40,0.04)",
                        transform: isSelected ? "translateY(-2px)" : "none",
                        transition: "all 0.2s",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${meta.color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Icon size={22} color={meta.color} />
                        </div>
                        {isSelected && (
                          <div style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--navy)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>✓</span>
                          </div>
                        )}
                      </div>

                      <h4 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "var(--navy)" }}>{cat.name}</h4>
                      <div
                        style={{
                          fontSize: 28,
                          fontWeight: 800,
                          color: meta.color,
                        }}
                      >
                        ₹{fareEstimates[cat.id]?.fare ?? "--"}
                      </div>

                      <div
                        style={{
                          fontSize: 13,
                          color: "#64748B",
                          marginBottom: 6,
                        }}
                      >
                        Estimated Fare
                      </div>

                      <div
                        style={{
                          fontSize: 13,
                          color: "#94A3B8",
                          marginBottom: 14,
                        }}
                      >
                        {fareEstimates[cat.id]?.distance ?? "--"} km • ₹{cat.price_per_km}/km
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {meta.features.map((f) => (
                          <div key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 5, height: 5, borderRadius: "50%", background: meta.color, flexShrink: 0 }} />
                            <span style={{ fontSize: 13, color: "#64748B" }}>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                disabled={!selectedCategory}
                onClick={() => setStep(3)}
                style={{
                  width: "100%", padding: "16px", marginTop: 20,
                  background: selectedCategory ? "var(--navy)" : "#E2E8F0",
                  color: selectedCategory ? "#fff" : "#94A3B8",
                  border: "none", borderRadius: 12,
                  fontSize: 15, fontWeight: 700,
                  cursor: selectedCategory ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                {selectedCategory ? `Continue with ${selectedCategory.name}` : "Select a ride type"}
                {selectedCategory && <ChevronRight size={18} />}
              </button>
            </div>
          )}

          {/* ─ STEP 3: CONFIRM ─ */}
          {step === 3 && (
            <div style={{ background: "#fff", borderRadius: 20, padding: "32px", border: "1px solid #F1F5F9", boxShadow: "0 4px 24px rgba(16,24,40,0.04)" }}>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <button onClick={() => setStep(2)} style={{ background: "#F1F5F9", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--navy)" }}>← Back</button>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "var(--navy)" }}>Confirm your ride</h3>
              </div>

              <div style={{ marginBottom: 20 }}>
                {/* Date & time */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
                  <div>
                    <label style={labelStyle}>Ride Date</label>
                    <div style={{ position: "relative" }}>
                      <Calendar size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                      <input type="date" name="ride_date" value={form.ride_date} onChange={(e) => setForm({ ...form, ride_date: e.target.value })}
                        style={{ width: "100%", padding: "13px 14px 13px 42px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 15, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Ride Time</label>
                    <div style={{ position: "relative" }}>
                      <Clock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                      <input type="time" name="ride_time" value={form.ride_time} onChange={(e) => setForm({ ...form, ride_time: e.target.value })}
                        style={{ width: "100%", padding: "13px 14px 13px 42px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 15, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                    </div>
                  </div>
                </div>

                <label style={labelStyle}>
                  Pickup House / Flat Details
                </label>
                <input
                  placeholder="House no., Flat no., Building"
                  value={form.pickup_manual_address}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pickup_manual_address: e.target.value
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "14px",
                    border: "1.5px solid #E2E8F0",
                    borderRadius: 10,
                    fontSize: 14,
                  }}
                />
              </div>
              <div style={{ marginBottom: 28 }}>
                <label style={labelStyle}>
                  Drop House / Flat Details
                </label>
                <input
                  placeholder="House no., Flat no., Building"
                  value={form.drop_manual_address}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      drop_manual_address: e.target.value
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "14px",
                    border: "1.5px solid #E2E8F0",
                    borderRadius: 10,
                    fontSize: 14,
                  }}
                />
              </div>

              {/* Route summary */}
              <div style={{ background: "#F8FAFC", borderRadius: 14, padding: "20px", marginBottom: 20 }}>
                <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 4 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E", border: "2px solid #fff", boxShadow: "0 0 0 2px #22C55E" }} />
                    <div style={{ flex: 1, width: 2, background: "#E2E8F0", minHeight: 20 }} />
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--accent)", border: "2px solid #fff", boxShadow: "0 0 0 2px var(--accent)" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Pickup</div>
                      <div style={{ fontSize: 14, color: "#0F172A", fontWeight: 500, lineHeight: 1.5 }}>{form.pickup_address}</div>
                      {form.pickup_manual_address && <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>{form.pickup_manual_address}</div>}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Drop</div>
                      <div style={{ fontSize: 14, color: "#0F172A", fontWeight: 500, lineHeight: 1.5 }}>{form.drop_address}</div>
                      {form.drop_manual_address && <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>{form.drop_manual_address}</div>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Fare card */}
              {selectedCategory && fareEstimates[selectedCategory.id] ? (
                <div style={{ background: "var(--navy)", borderRadius: 16, padding: "24px 28px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ color: "#64748B", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Estimated Fare · {selectedCategory?.name}</div>
                    <div style={{ color: "#fff", fontSize: 36, fontWeight: 800, letterSpacing: "-1px" }}>₹{fareEstimates[selectedCategory.id].fare}</div>
                    <div style={{ color: "#475569", fontSize: 13, marginTop: 4 }}>Distance: {fareEstimates[selectedCategory.id].distance} km · ₹{selectedCategory?.price_per_km}/km</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {form.ride_date && <div style={{ color: "#94A3B8", fontSize: 14 }}>{form.ride_date}</div>}
                    {form.ride_time && <div style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>{form.ride_time}</div>}
                  </div>
                </div>
              ) : (
                <div style={{ background: "#F8FAFC", borderRadius: 16, padding: "20px", marginBottom: 20, textAlign: "center", color: "#94A3B8", fontSize: 14 }}>
                  Calculating fare...
                </div>
              )}

              <button
                onClick={handleBookRide}
                disabled={
                  loading ||
                  !selectedCategory ||
                  !fareEstimates[selectedCategory.id]
                }
                style={{
                  width: "100%", padding: "18px",
                  background:
                    loading ||
                      !selectedCategory ||
                      !fareEstimates[selectedCategory.id] ? "#94A3B8" : "var(--accent)",
                  color: "#fff", border: "none", borderRadius: 12,
                  fontSize: 16, fontWeight: 700,
                  cursor:
                    loading || !selectedCategory || !fareEstimates[selectedCategory.id]
                      ? "not-allowed"
                      : "pointer",
                  letterSpacing: "0.2px",
                }}
              >
                {loading ? "Booking..." : `Confirm & Book ${selectedCategory?.name || ""}`}
              </button>

              <p style={{ textAlign: "center", color: "#94A3B8", fontSize: 13, marginTop: 14 }}>
                Notifications will go to all available drivers. First to accept gets your ride.
              </p>
            </div>
          )}

        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
