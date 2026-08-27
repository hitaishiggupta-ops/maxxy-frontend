"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users, Truck, Radio, Route, CheckCircle2,
  IndianRupee, XCircle, Wallet, Activity,
  MapPin, Navigation, Car, Phone,
  ArrowRight, TrendingUp, Clock,
} from "lucide-react";

import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import {
  getDashboardStats, getCustomerDashboardStats,
  getDriverDashboardStats, getAllRides,
} from "@/services/dashboardService";
import { updateAvailability } from "@/services/driverService";

//  Greeting based on time of day         
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [customerStats, setCustomerStats] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [driverStats, setDriverStats] = useState(null);
  const [recentRides, setRecentRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [togglingOnline, setTogglingOnline] = useState(false);

  const fetchStats = useCallback(async () => {
    try { const r = await getDashboardStats(); setStats(r.data.data); }
    catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  const fetchRecentRides = useCallback(async () => {
    try { const r = await getAllRides(); setRecentRides((r.data.data || []).slice(0, 5)); }
    catch (e) { console.log(e); }
  }, []);

  const fetchCustomerStats = useCallback(async () => {
    try {
      const r = await getCustomerDashboardStats();
      setCustomerStats(r.data.data.stats);
      setActiveRide(r.data.data.activeRide);
    } catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  const fetchDriverStats = useCallback(async () => {
    try { const r = await getDriverDashboardStats(); setDriverStats(r.data.data); }
    catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (user?.type === "admin") { fetchStats(); fetchRecentRides(); }
    else if (user?.type === "customer") fetchCustomerStats();
    else if (user?.type === "driver") fetchDriverStats();
    else setLoading(false);
  }, [user]);

  // Poll customer stats every 5s for active ride updates
  useEffect(() => {
    if (user?.type !== "customer") return;
    const id = setInterval(fetchCustomerStats, 5000);
    return () => clearInterval(id);
  }, [user, fetchCustomerStats]);

  const handleToggleOnline = async () => {
    try {
      setTogglingOnline(true);
      const next = !isOnline;
      await updateAvailability({ is_online: next });
      setIsOnline(next);
    } catch (e) { console.log(e); }
    finally { setTogglingOnline(false); }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>

        {loading && (
          <div className="form-card">
            {[0, 1, 2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom: 12 }} />)}
          </div>
        )}

        {/* ════════════════════════════════════════
            ADMIN DASHBOARD
        ════════════════════════════════════════ */}
        {user?.type === "admin" && stats && (
          <>
            {/* Greeting bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
                  {getGreeting()}, Admin  !!
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>
                  Here's what's happening across Maxxxy today.
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 12, padding: "10px 16px" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E" }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#15803D" }}>Platform Online</span>
              </div>
            </div>

            {/* Stat grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 28 }}>
              <StatCard title="Total Users" value={stats.total_users} icon={Users} accent="#4F86C6" />
              <StatCard title="Total Drivers" value={stats.total_drivers} icon={Truck} accent="var(--accent)" />
              <StatCard title="Online Drivers" value={stats.online_drivers} icon={Radio} accent="#8E7CC3" live />
              <StatCard title="Total Rides" value={stats.total_rides} icon={Route} accent="#8E7CC3" />
              <StatCard title="Completed Rides" value={stats.completed_rides} icon={CheckCircle2} accent="#3A8523" />
              <StatCard title="Total Revenue" value={`₹${Number(stats.total_revenue).toLocaleString()}`} icon={IndianRupee} accent="#3A8523" />
            </div>

            {/* Recent rides */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "28px 32px", border: "1px solid #F1F5F9", boxShadow: "0 4px 24px rgba(16,24,40,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
                <div>
                  <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 700, color: "var(--navy)" }}>Recent Rides</h3>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>Latest 5 ride activities</p>
                </div>
                <Link href="/dashboard/rides" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
                  View all <ArrowRight size={14} />
                </Link>
              </div>

              {recentRides.length === 0 ? (
                <div className="empty-state"><p>No rides yet.</p></div>
              ) : (
                <table className="theme-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", paddingLeft: 16 }}>Ride No.</th>
                      <th>Customer</th>
                      <th>Driver</th>
                      <th>Status</th>
                      <th>Fare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRides.map(ride => (
                      <tr key={ride.id}>
                        <td style={{ textAlign: "left", paddingLeft: 16, fontFamily: "monospace", fontSize: 12, color: "var(--text-muted)" }}>
                          {ride.ride_number}
                        </td>
                        <td style={{ fontWeight: 500 }}>{ride.customer_name}</td>
                        <td style={{ color: "var(--text-muted)" }}>{ride.driver_name || "—"}</td>
                        <td>
                          <span className={`status-chip status-${ride.ride_status}`}>
                            <span className="status-dot" />
                            {ride.ride_status}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: "var(--navy)", fontSize: 14 }}>
                            ₹{ride.final_fare || ride.estimated_fare}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ════════════════════════════════════════
            CUSTOMER DASHBOARD
        ════════════════════════════════════════ */}
        {user?.type === "customer" && customerStats && (
          <>
            {/* Greeting */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
                  {getGreeting()}, {user.name?.split(" ")[0]}  !!
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>
                  Ready for your next ride?
                </div>
              </div>
              <Link href="/dashboard/book-ride">
                <button style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 22px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(206,106,108,0.35)" }}>
                  <Car size={18} /> Book a Ride
                </button>
              </Link>
            </div>

            {/* Active ride card — only if a ride is in progress */}
            {activeRide && (
              <div style={{
                background: "var(--navy)", borderRadius: 20, padding: "24px 28px",
                marginBottom: 24, position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -80, right: -60, pointerEvents: "none" }} />
                <div style={{ position: "relative", zIndex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: activeRide.ride_status === "accepted" ? "#2196F3" : activeRide.ride_status === "started" ? "#22C55E" : "#F59E0B", animation: "ping 1.5s infinite", flexShrink: 0 }} />
                    <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>
                      {activeRide.ride_status === "requested" && "Searching for a driver..."}
                      {activeRide.ride_status === "accepted" && "Driver on the way!"}
                      {activeRide.ride_status === "started" && "Ride in progress"}
                    </span>
                    <span style={{ marginLeft: "auto", background: "rgba(255,255,255,0.1)", color: "#94A3B8", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600, textTransform: "uppercase" }}>
                      {activeRide.ride_status}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: activeRide.ride_status === "accepted" && activeRide.ride_otp ? 16 : 0 }}>
                    <RideInfoChip icon={<MapPin size={13} />} label="Pickup" value={activeRide.pickup_address} />
                    <RideInfoChip icon={<Navigation size={13} />} label="Drop" value={activeRide.drop_address} />
                    {activeRide.driver_name && <RideInfoChip icon={<Car size={13} />} label="Driver" value={`${activeRide.driver_name}${activeRide.vehicle_number ? " · " + activeRide.vehicle_number : ""}`} />}
                    {activeRide.driver_phone && <RideInfoChip icon={<Phone size={13} />} label="Phone" value={activeRide.driver_phone} />}
                  </div>

                  {activeRide.ride_status === "accepted" && activeRide.ride_otp && (
                    <div style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 14, padding: "16px 20px", textAlign: "center" }}>
                      <p style={{ color: "#94A3B8", fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 8px" }}>Your Ride OTP</p>
                      <div style={{ fontSize: 44, fontWeight: 800, color: "#fff", letterSpacing: "12px", fontFamily: "monospace" }}>{activeRide.ride_otp}</div>
                    </div>
                  )}
                </div>
                <style>{`@keyframes ping { 75%,100%{transform:scale(2);opacity:0;} }`}</style>
              </div>
            )}

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 28 }}>
              <StatCard title="Total Rides" value={customerStats.total_rides} icon={Route} accent="#4F86C6" />
              <StatCard title="Completed" value={customerStats.completed_rides} icon={CheckCircle2} accent="#3A8523" />
              <StatCard title="Cancelled" value={customerStats.cancelled_rides} icon={XCircle} accent="#F44336" />
              <StatCard title="Total Spent" value={`₹${Number(customerStats.total_spent).toLocaleString()}`} icon={Wallet} accent="var(--accent)" />
            </div>

            {/* Quick links */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <QuickLink href="/dashboard/my-rides" icon={Route} label="My Rides" desc="View all your past and active rides" />
              <QuickLink href="/dashboard/wallet" icon={Wallet} label="My Wallet" desc="Top up and track your wallet balance" />
            </div>
          </>
        )}

        {/* ════════════════════════════════════════
            DRIVER DASHBOARD
        ════════════════════════════════════════ */}
        {user?.type === "driver" && driverStats && (
          <>
            {/* Greeting + online toggle */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
                  {getGreeting()}, {user.name?.split(" ")[0]}  !!
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>
                  {isOnline ? "You're online and accepting rides" : "You're offline — go online to receive ride requests"}
                </div>
              </div>

              {/* Online toggle */}
              <button
                onClick={handleToggleOnline}
                disabled={togglingOnline}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "12px 24px",
                  background: isOnline ? "#F0FDF4" : "var(--navy)",
                  border: isOnline ? "1.5px solid #BBF7D0" : "none",
                  borderRadius: 14, cursor: togglingOnline ? "not-allowed" : "pointer",
                  transition: "all 0.25s",
                }}
              >
                <div style={{
                  width: 36, height: 20, borderRadius: 999,
                  background: isOnline ? "#22C55E" : "#475569",
                  position: "relative", transition: "background 0.25s",
                }}>
                  <div style={{
                    width: 14, height: 14, borderRadius: "50%", background: "#fff",
                    position: "absolute", top: 3,
                    left: isOnline ? 19 : 3,
                    transition: "left 0.25s",
                  }} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: isOnline ? "#15803D" : "#fff" }}>
                  {togglingOnline ? "Updating..." : isOnline ? "Online" : "Go Online"}
                </span>
              </button>
            </div>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20, marginBottom: 28 }}>
              <StatCard title="Total Rides" value={driverStats.total_rides} icon={Route} accent="#4F86C6" />
              <StatCard title="Completed" value={driverStats.completed_rides} icon={CheckCircle2} accent="#3A8523" />
              <StatCard title="Cancelled" value={driverStats.cancelled_rides} icon={XCircle} accent="#F44336" />
              <StatCard title="Active Rides" value={driverStats.active_rides} icon={Activity} accent="var(--accent)" live />
              <StatCard title="Total Earnings" value={`₹${Number(driverStats.total_earnings).toLocaleString()}`} icon={Wallet} accent="#3A8523" />
            </div>

            {/* Quick links */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <QuickLink href="/dashboard/ride-requests" icon={Route} label="Ride Requests" desc="See open requests and accept rides" accent />
              <QuickLink href="/dashboard/earnings" icon={Wallet} label="My Earnings" desc="Track your income and trip history" />
            </div>
          </>
        )}

      </DashboardLayout>
    </ProtectedRoute>
  );
}

//  Sub-components             

function StatCard({ title, value, icon: Icon, accent, live }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 18, padding: "22px 24px",
      border: "1px solid #F1F5F9",
      boxShadow: "0 4px 16px rgba(16,24,40,0.04)",
      borderTop: `3px solid ${accent}`,
      display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13, fontWeight: 500 }}>{title}</p>
          {live && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22C55E", display: "inline-block" }} />}
        </div>
        <h2 style={{ margin: 0, fontSize: 30, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
          {value}
        </h2>
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 13, background: `${accent}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={21} color={accent} />
      </div>
    </div>
  );
}

function QuickLink({ href, icon: Icon, label, desc, accent }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div style={{
        background: accent ? "var(--navy)" : "#fff",
        borderRadius: 18, padding: "22px 24px",
        border: accent ? "none" : "1px solid #F1F5F9",
        boxShadow: accent ? "0 8px 24px rgba(27,48,73,0.2)" : "0 4px 16px rgba(16,24,40,0.04)",
        display: "flex", alignItems: "center", gap: 16, cursor: "pointer",
        transition: "transform 0.2s",
      }}
        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
        onMouseLeave={e => e.currentTarget.style.transform = "none"}
      >
        <div style={{ width: 48, height: 48, borderRadius: 14, background: accent ? "rgba(255,255,255,0.12)" : "var(--accent-light)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon size={22} color={accent ? "#fff" : "var(--accent)"} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: accent ? "#fff" : "var(--navy)", marginBottom: 4 }}>{label}</div>
          <div style={{ fontSize: 13, color: accent ? "#94A3B8" : "var(--text-muted)", lineHeight: 1.5 }}>{desc}</div>
        </div>
        <ArrowRight size={18} color={accent ? "#64748B" : "#CBD5E1"} />
      </div>
    </Link>
  );
}

function RideInfoChip({ icon, label, value }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: "10px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#64748B", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 5 }}>
        {icon} {label}
      </div>
      <div style={{ color: "#E2E8F0", fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}>{value || "—"}</div>
    </div>
  );
}