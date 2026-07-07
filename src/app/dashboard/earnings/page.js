"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";
import { getDriverEarnings } from "@/services/driverService"; // ← from driverService, not paymentService
import { TrendingUp, Route, IndianRupee, Award, ArrowUpRight } from "lucide-react";

export default function EarningsPage() {
  const [data, setData] = useState({ total_earnings: 0, total_rides: 0, earnings: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getDriverEarnings();
      setData(res.data.data);
    } catch (e) {
      setError("Failed to load earnings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalEarnings = Number(data.total_earnings || 0);
  const totalRides = Number(data.total_rides || 0);
  const avgPerRide = totalRides > 0 ? (totalEarnings / totalRides).toFixed(2) : 0;
  const earnings = data.earnings || [];

  const fmt = (n) => Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 });

  return (
    <ProtectedRoute>
      <RoleProtected allowedRoles={["driver"]}>
        <DashboardLayout>

          {/* Page header */}
          <div className="page-header">
            <div>
              <div className="page-title">My Earnings</div>
              <div className="page-subtitle">Track your income and completed ride history</div>
            </div>
          </div>

          {loading ? (
            <div className="form-card">
              {[0, 1, 2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom: 12 }} />)}
            </div>
          ) : error ? (
            <div style={{ background: "#FFF1EE", border: "1px solid #FECACA", color: "#DC2626", padding: "16px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600 }}>
              {error}
            </div>
          ) : (
            <>
              {/* ── HERO EARNINGS CARD ── */}
              <div style={{
                background: "var(--navy)",
                borderRadius: 24,
                padding: "40px 48px",
                marginBottom: 24,
                position: "relative",
                overflow: "hidden",
              }}>
                <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -100, right: -60, pointerEvents: "none" }} />
                <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.03)", bottom: -60, left: 40, pointerEvents: "none" }} />

                <div style={{ position: "relative", zIndex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(206,106,108,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <IndianRupee size={18} color="var(--accent)" />
                    </div>
                    <span style={{ color: "#94A3B8", fontSize: 13, fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase" }}>Total Earnings</span>
                  </div>

                  <div style={{ fontSize: 56, fontWeight: 800, color: "#fff", letterSpacing: "-2px", lineHeight: 1, marginBottom: 8 }}>
                    ₹{fmt(totalEarnings)}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#22C55E" }}>
                    <ArrowUpRight size={16} />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>From {totalRides} completed rides</span>
                  </div>
                </div>
              </div>

              {/* ── STAT CARDS ── */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 28 }}>
                <StatCard icon={Route} label="Rides Completed" value={totalRides} color="#4F86C6" suffix="" prefix="" />
                <StatCard icon={TrendingUp} label="Avg per Ride" value={fmt(avgPerRide)} color="#8E7CC3" suffix="" prefix="₹" />
                <StatCard icon={Award} label="Completion Rate" value="100" color="#3A8523" suffix="%" prefix="" />
              </div>

              {/* ── EARNINGS TABLE ── */}
              <div style={{ background: "#fff", borderRadius: 20, padding: "28px 32px", border: "1px solid #F1F5F9", boxShadow: "0 4px 24px rgba(16,24,40,0.04)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "var(--navy)" }}>Ride History</h3>
                    <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>{earnings.length} rides · sorted by latest</p>
                  </div>
                </div>

                {earnings.length === 0 ? (
                  <div className="empty-state">
                    <Route size={36} color="#E2E8F0" style={{ marginBottom: 12 }} />
                    <p style={{ margin: 0, color: "#94A3B8" }}>No completed rides yet. Complete rides to see your earnings here.</p>
                  </div>
                ) : (
                  <table className="theme-table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", paddingLeft: 16 }}>Ride Number</th>
                        <th>Date</th>
                        <th>Earning</th>
                      </tr>
                    </thead>
                    <tbody>
                      {earnings.map((item, i) => (
                        <tr key={item.id}>
                          <td style={{ textAlign: "left", paddingLeft: 16 }}>
                            <span style={{ fontFamily: "monospace", fontSize: 13, color: "#64748B" }}>
                              {item.ride_number}
                            </span>
                          </td>
                          <td>
                            {/* date comes as dd-mm-yyyy string from backend — display directly */}
                            <span style={{ fontSize: 13, color: "#64748B" }}>{item.date || "—"}</span>
                          </td>
                          <td>
                            <span style={{ fontSize: 15, fontWeight: 800, color: "#3A8523" }}>
                              +₹{fmt(item.earning)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr style={{ borderTop: "2px solid #F1F5F9" }}>
                        <td colSpan={2} style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: "var(--navy)", textAlign: "left" }}>Total</td>
                        <td style={{ padding: "14px 12px", fontSize: 16, fontWeight: 800, color: "var(--navy)" }}>₹{fmt(totalEarnings)}</td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>
            </>
          )}

        </DashboardLayout>
      </RoleProtected>
    </ProtectedRoute>
  );
}

function StatCard({ icon: Icon, label, value, color, prefix, suffix }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 18, padding: "24px",
      border: "1px solid #F1F5F9",
      boxShadow: "0 4px 16px rgba(16,24,40,0.04)",
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
        <Icon size={20} color={color} />
      </div>
      <p style={{ margin: "0 0 8px", color: "#64748B", fontSize: 13, fontWeight: 500 }}>{label}</p>
      <h2 style={{ margin: 0, fontSize: 30, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
        {prefix}{value}{suffix}
      </h2>
    </div>
  );
}
