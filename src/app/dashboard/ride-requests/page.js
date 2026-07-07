"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";
import {
  getPendingRides,
  getAssignedRides,
  acceptRide,
  verifyRideOTP,
  startRide,
  completeRide,
} from "@/services/rideService";
import { MapPin, Navigation, Route, Clock, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

export default function RideRequestsPage() {

  const [pendingRides, setPendingRides] = useState([]);   // unassigned — all drivers see these
  const [myRides, setMyRides] = useState([]);              // this driver's accepted/started/completed
  const [otpValues, setOtpValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { type: 'success'|'error', msg }
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [pendingRes, myRes] = await Promise.all([
        getPendingRides(),
        getAssignedRides(),
      ]);
      setPendingRides(pendingRes.data.data || []);
      setMyRides(myRes.data.data || []);
      setLastRefreshed(new Date());
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Auto-poll every 15 seconds for new ride requests
  useEffect(() => {
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  const handleAccept = async (rideId) => {
    try {
      await acceptRide(rideId);
      showToast("success", "Ride accepted! Check 'My Rides' below.");
      fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to accept — ride may already be taken.");
    }
  };

  const handleVerifyOtp = async (rideId) => {
    try {
      await verifyRideOTP(rideId, otpValues[rideId]);
      showToast("success", "OTP verified. You can now start the ride.");
      fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Invalid OTP. Please try again.");
    }
  };

  const handleStartRide = async (rideId) => {
    try {
      await startRide(rideId);
      showToast("success", "Ride started!");
      fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Verify OTP first before starting.");
    }
  };

  const handleCompleteRide = async (rideId) => {
    try {
      await completeRide(rideId);
      showToast("success", "Ride completed! Great job.");
      fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to complete ride.");
    }
  };

  const activeRides = myRides.filter(r => r.ride_status === "accepted" || r.ride_status === "started");
  const completedRides = myRides.filter(r => r.ride_status === "completed");

  return (
    <ProtectedRoute>
      <RoleProtected allowedRoles={["driver"]}>
        <DashboardLayout>

          {/* Toast */}
          {toast && (
            <div style={{
              position: "fixed", top: 24, right: 24, zIndex: 999,
              background: toast.type === "success" ? "#F0FDF4" : "#FFF1EE",
              border: `1px solid ${toast.type === "success" ? "#BBF7D0" : "#FECACA"}`,
              color: toast.type === "success" ? "#15803D" : "#DC2626",
              padding: "14px 20px", borderRadius: 12,
              fontSize: 14, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
              maxWidth: 360,
            }}>
              {toast.type === "success"
                ? <CheckCircle size={18} />
                : <AlertCircle size={18} />}
              {toast.msg}
            </div>
          )}

          {/* Page header */}
          <div className="page-header">
            <div>
              <div className="page-title">Ride Requests</div>
              <div className="page-subtitle">
                Open requests refresh every 15 seconds automatically
              </div>
            </div>
            <button
              onClick={fetchAll}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "#fff", border: "1.5px solid #E2E8F0",
                borderRadius: 10, padding: "10px 16px",
                fontSize: 14, fontWeight: 600, color: "var(--navy)",
                cursor: "pointer",
              }}
            >
              <RefreshCw size={15} />
              Refresh
              {lastRefreshed && (
                <span style={{ color: "#94A3B8", fontWeight: 400 }}>
                  · {lastRefreshed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              )}
            </button>
          </div>

          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 32 }}>
            <StatCard label="Open Requests" value={pendingRides.length} color="#4F86C6" />
            <StatCard label="Active Rides" value={activeRides.length} color="var(--accent)" />
            <StatCard label="Completed Today" value={completedRides.length} color="#3A8523" />
          </div>

          {loading ? (
            <div className="form-card">
              {[0,1,2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom: 12 }} />)}
            </div>
          ) : (
            <>
              {/* ── SECTION 1: OPEN REQUESTS ── */}
              <SectionHeading
                title="Open Ride Requests"
                subtitle="First driver to accept gets the ride"
                count={pendingRides.length}
                dot="#4F86C6"
              />

              {pendingRides.length === 0 ? (
                <EmptyState message="No open requests right now. New requests will appear here automatically." />
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16, marginBottom: 40 }}>
                  {pendingRides.map((ride) => (
                    <RideCard key={ride.id} ride={ride} mode="pending">
                      <button
                        onClick={() => handleAccept(ride.id)}
                        style={{
                          width: "100%", padding: "13px",
                          background: "var(--navy)", color: "#fff",
                          border: "none", borderRadius: 10,
                          fontSize: 14, fontWeight: 700, cursor: "pointer",
                          marginTop: 16,
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "var(--accent)"}
                        onMouseLeave={e => e.currentTarget.style.background = "var(--navy)"}
                      >
                        Accept Ride
                      </button>
                    </RideCard>
                  ))}
                </div>
              )}

              {/* ── SECTION 2: MY ACTIVE RIDES ── */}
              {activeRides.length > 0 && (
                <>
                  <SectionHeading
                    title="My Active Rides"
                    subtitle="Complete OTP verification then start the ride"
                    count={activeRides.length}
                    dot="var(--accent)"
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16, marginBottom: 40 }}>
                    {activeRides.map((ride) => (
                      <RideCard key={ride.id} ride={ride} mode="active">

                        {/* OTP + action buttons */}
                        {ride.ride_status === "accepted" && (
                          <div style={{ marginTop: 16 }}>
                            <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>
                              Enter Customer OTP
                            </label>
                            <div style={{ display: "flex", gap: 10 }}>
                              <input
                                type="text"
                                placeholder="4-digit OTP"
                                value={otpValues[ride.id] || ""}
                                onChange={(e) => setOtpValues({ ...otpValues, [ride.id]: e.target.value })}
                                maxLength={4}
                                style={{
                                  flex: 1, padding: "12px 16px",
                                  border: "1.5px solid #E2E8F0", borderRadius: 10,
                                  fontSize: 18, letterSpacing: "6px", textAlign: "center",
                                  fontFamily: "monospace", outline: "none",
                                  boxSizing: "border-box",
                                }}
                              />
                              <button
                                onClick={() => handleVerifyOtp(ride.id)}
                                style={{
                                  padding: "12px 18px",
                                  background: "#EFF6FF", color: "#2563EB",
                                  border: "1.5px solid #BFDBFE", borderRadius: 10,
                                  fontSize: 14, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
                                }}
                              >
                                Verify
                              </button>
                            </div>
                            <button
                              onClick={() => handleStartRide(ride.id)}
                              style={{
                                width: "100%", padding: "13px",
                                background: "#F0FDF4", color: "#15803D",
                                border: "1.5px solid #BBF7D0", borderRadius: 10,
                                fontSize: 14, fontWeight: 700, cursor: "pointer",
                                marginTop: 10,
                              }}
                            >
                              Start Ride (after OTP)
                            </button>
                          </div>
                        )}

                        {ride.ride_status === "started" && (
                          <button
                            onClick={() => handleCompleteRide(ride.id)}
                            style={{
                              width: "100%", padding: "14px",
                              background: "var(--accent)", color: "#fff",
                              border: "none", borderRadius: 10,
                              fontSize: 15, fontWeight: 700, cursor: "pointer",
                              marginTop: 16,
                            }}
                          >
                            Complete Ride
                          </button>
                        )}
                      </RideCard>
                    ))}
                  </div>
                </>
              )}

              {/* ── SECTION 3: COMPLETED ── */}
              {completedRides.length > 0 && (
                <>
                  <SectionHeading
                    title="Completed Rides"
                    subtitle="Your completed trip history"
                    count={completedRides.length}
                    dot="#3A8523"
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>
                    {completedRides.map((ride) => (
                      <RideCard key={ride.id} ride={ride} mode="completed" />
                    ))}
                  </div>
                </>
              )}
            </>
          )}

        </DashboardLayout>
      </RoleProtected>
    </ProtectedRoute>
  );
}

// ── Sub-components ──

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 16, padding: "22px 24px",
      border: "1px solid #F1F5F9",
      boxShadow: "0 4px 16px rgba(16,24,40,0.04)",
      borderTop: `3px solid ${color}`,
    }}>
      <p style={{ margin: "0 0 8px", color: "#64748B", fontSize: 13, fontWeight: 500 }}>{label}</p>
      <h2 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: "var(--navy)" }}>{value}</h2>
    </div>
  );
}

function SectionHeading({ title, subtitle, count, dot }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: dot, flexShrink: 0 }} />
      <div>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "var(--navy)" }}>
          {title}
          <span style={{ marginLeft: 8, background: "#F1F5F9", color: "#64748B", fontSize: 12, fontWeight: 600, padding: "2px 8px", borderRadius: 999 }}>
            {count}
          </span>
        </h3>
        <p style={{ margin: 0, fontSize: 13, color: "#94A3B8" }}>{subtitle}</p>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 16, padding: "40px 24px",
      border: "1px solid #F1F5F9", textAlign: "center",
      color: "#94A3B8", marginBottom: 40,
    }}>
      <p style={{ margin: 0, fontSize: 15 }}>{message}</p>
    </div>
  );
}

function RideCard({ ride, mode, children }) {
  const statusColors = {
    requested: { bg: "#FFF3CD", color: "#FF9800" },
    accepted:  { bg: "#E3F2FD", color: "#2196F3" },
    started:   { bg: "#F3E5F5", color: "#9C27B0" },
    completed: { bg: "#E8F5E9", color: "#3A8523" },
    cancelled: { bg: "#FFEBEE", color: "#F44336" },
  };
  const s = statusColors[ride.ride_status] || statusColors.requested;

  return (
    <div style={{
      background: "#fff", borderRadius: 16, padding: "22px",
      border: "1px solid #F1F5F9",
      boxShadow: "0 4px 20px rgba(16,24,40,0.05)",
    }}>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 4 }}>
            {ride.ride_number}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--navy)" }}>
            {ride.customer_name || "Customer"}
          </div>
          {ride.customer_phone && (
            <div style={{ fontSize: 13, color: "#64748B" }}>{ride.customer_phone}</div>
          )}
        </div>
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: s.bg, color: s.color,
          padding: "5px 12px", borderRadius: 999,
          fontSize: 12, fontWeight: 700,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
          {ride.ride_status}
        </span>
      </div>

      {/* Route */}
      <div style={{ background: "#F8FAFC", borderRadius: 12, padding: "14px 16px", marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
          <MapPin size={15} color="#22C55E" style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{ride.pickup_address}</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Navigation size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{ride.drop_address}</span>
        </div>
      </div>

      {/* Meta row */}
      <div style={{ display: "flex", gap: 20 }}>
        {ride.distance && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Route size={13} color="#94A3B8" />
            <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>{ride.distance} km</span>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)" }}>
            ₹{ride.estimated_fare}
          </span>
        </div>
        {ride.scheduled_at && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={13} color="#94A3B8" />
            <span style={{ fontSize: 13, color: "#64748B" }}>
              {new Date(ride.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}
      </div>

      {children}
    </div>
  );
}