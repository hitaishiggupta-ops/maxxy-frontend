"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";
import { useAuth } from "@/context/AuthContext";
import { getMyRides, cancelRide } from "@/services/rideService";
import { getCustomerDashboardStats } from "@/services/dashboardService";
import { applyCoupon }
  from "@/services/couponService";
import { createPayment, getWalletBalance } from "@/services/paymentService";
import {
  MapPin, Navigation, Car, Phone, Route,
  CheckCircle, XCircle, Clock, X,
  CreditCard, IndianRupee, ChevronRight,
  Calendar, User,
} from "lucide-react";

export default function MyRidesPage() {
  const { user } = useAuth();
  const [rides, setRides] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedRide, setSelectedRide] = useState(null); // drawer
  const [couponCode, setCouponCode] = useState("");
  const [couponData, setCouponData] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null); // ride object when Pay Now clicked
  const [walletBalance, setWalletBalance] = useState(0);

  const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchRides = useCallback(async () => {
    try {
      const res = await getMyRides();
      setRides(res.data.data || []);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, []);

  const fetchActiveRide = useCallback(async () => {
    try {
      const res = await getCustomerDashboardStats();
      setActiveRide(res.data.data?.activeRide || null);
    } catch (e) { console.log(e); }
  }, []);

  useEffect(() => {
    fetchRides();
    fetchActiveRide();
  }, [fetchRides, fetchActiveRide]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchActiveRide();
      fetchRides();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchActiveRide, fetchRides]);

  // keep drawer in sync with latest ride data
  useEffect(() => {
    if (selectedRide) {
      const updated = rides.find(r => r.id === selectedRide.id);
      if (updated) setSelectedRide(updated);
    }
  }, [rides]);

  const handleApplyCoupon =
    async (ride) => {

      if (!couponCode) {
        showToast(
          "error",
          "Enter coupon code"
        );
        return;
      }

      try {

        setCouponLoading(true);

        const res =
          await applyCoupon({

            coupon_code:
              couponCode,

            ride_amount:
              ride.final_fare ||
              ride.estimated_fare

          });

        setCouponData(
          res.data
        );

        showToast(
          "success",
          res.data.message
        );

      }
      catch (err) {

        setCouponData(null);

        showToast(
          "error",
          err.response?.data?.message
          || "Invalid Coupon"
        );

      }
      finally {

        setCouponLoading(false);

      }

    };

  const openPaymentModal = async (ride) => {
    try {
      const res = await getWalletBalance();
      setWalletBalance(res.data.data.balance);
    } catch (e) {
      setWalletBalance(0);
    }
    setPaymentModal(ride);
  };

  const handlePayment = async (ride, method) => {
    const fare = couponData?.final_amount || ride.final_fare || ride.estimated_fare;
    const useWallet = method === "wallet";

    if (useWallet && walletBalance < fare) {
      showToast("error", `Insufficient wallet balance. Available ₹${walletBalance}, needed ₹${fare}`);
      return;
    }

    try {
      await createPayment({
        ride_id: ride.id,
        payment_method_id: 1,
        amount: ride.final_fare || ride.estimated_fare,
        tax_amount: 0, surge_amount: 0, platform_fee: 0,
        waiting_charge: 0, toll_charge: 0, parking_charge: 0, extra_charge: 0,
        coupon_id: couponData?.coupon_id || null,
        discount_amount: couponData?.coupon_discount || 0,
        wallet_used_amount: useWallet ? fare : 0,
        final_payable_amount: fare,
        payment_gateway: useWallet ? "wallet" : "cash",
        transaction_id: "TXN" + Date.now(),
        fare_breakdowns: [],
      });
      showToast("success", `Payment successful via ${useWallet ? "Wallet" : "Cash"}!`);
      setPaymentModal(null);
      setCouponData(null);
      setCouponCode("");
      fetchRides();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Payment failed");
    }
  };

  const handleCancelRide = async (rideId) => {
    try {
      await cancelRide(rideId);
      showToast("success", "Ride cancelled successfully");
      setSelectedRide(null);
      fetchRides();
      fetchActiveRide();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to cancel");
    }
  };

  const completed = rides.filter(r => r.ride_status === "completed").length;
  const active = rides.filter(r => !["completed", "cancelled"].includes(r.ride_status)).length;

  const statusColors = {
    requested: { bg: "#FFF3CD", color: "#FF9800" },
    accepted: { bg: "#E3F2FD", color: "#2196F3" },
    started: { bg: "#F3E5F5", color: "#9C27B0" },
    completed: { bg: "#E8F5E9", color: "#3A8523" },
    cancelled: { bg: "#FFEBEE", color: "#F44336" },
  };

  return (
    <ProtectedRoute>
      <RoleProtected allowedRoles={["customer"]}>
        <DashboardLayout>

          {/* Toast */}
          {toast && (
            <div style={{
              position: "fixed", top: 24, right: 24, zIndex: 1000,
              background: toast.type === "success" ? "#F0FDF4" : "#FFF1EE",
              border: `1px solid ${toast.type === "success" ? "#BBF7D0" : "#FECACA"}`,
              color: toast.type === "success" ? "#15803D" : "#DC2626",
              padding: "14px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
            }}>
              {toast.type === "success" ? <CheckCircle size={18} /> : <XCircle size={18} />}
              {toast.msg}
            </div>
          )}

          {paymentModal && (
  <div style={{
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.45)",
    zIndex: 1001,
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 20,
  }}>
    <div style={{
      background: "#fff", borderRadius: 22, padding: "32px",
      width: "100%", maxWidth: 420,
      boxShadow: "0 24px 60px rgba(0,0,0,0.2)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: "var(--navy)" }}>
          Choose Payment Method
        </h3>
        <button
          onClick={() => setPaymentModal(null)}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 22, lineHeight: 1 }}
        >×</button>
      </div>

      {/* Fare summary */}
      <div style={{ background: "#F8FAFC", borderRadius: 14, padding: "16px 18px", marginBottom: 22 }}>
        <div style={{ fontSize: 12, color: "#94A3B8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>
          Amount to Pay
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: "var(--navy)", letterSpacing: "-0.5px" }}>
          ₹{couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare}
        </div>
        {couponData && (
          <div style={{ fontSize: 13, color: "#3A8523", marginTop: 4, fontWeight: 600 }}>
            Coupon applied — saved ₹{couponData.coupon_discount}
          </div>
        )}
      </div>

      {/* Wallet option */}
      <button
        onClick={() => handlePayment(paymentModal, "wallet")}
        disabled={walletBalance < (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare)}
        style={{
          width: "100%", padding: "16px 20px", marginBottom: 12,
          background: walletBalance >= (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare)
            ? "#F0FDF4" : "#F8FAFC",
          border: `1.5px solid ${walletBalance >= (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare)
            ? "#BBF7D0" : "#E2E8F0"}`,
          borderRadius: 14, cursor:
          walletBalance >= (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare)
            ? "pointer" : "not-allowed",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          transition: "all 0.2s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 20 }}>👛</span>
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--navy)" }}>Pay with Wallet</div>
            <div style={{ fontSize: 13, color: walletBalance >= (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare) ? "#3A8523" : "#F44336", fontWeight: 600 }}>
              Balance: ₹{walletBalance}
              {walletBalance < (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare) &&
                ` (need ₹${((couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare) - walletBalance)} more)`}
            </div>
          </div>
        </div>
        {walletBalance >= (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare) && (
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#3A8523", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle size={16} color="#fff" />
          </div>
        )}
      </button>

      {/* Cash option */}
      <button
        onClick={() => handlePayment(paymentModal, "cash")}
        style={{
          width: "100%", padding: "16px 20px",
          background: "#fff",
          border: "1.5px solid #E2E8F0",
          borderRadius: 14, cursor: "pointer",
          display: "flex", alignItems: "center", gap: 12,
          transition: "all 0.2s",
        }}
      >
        <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--accent-light)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CreditCard size={18} color="var(--accent)" />
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: "var(--navy)" }}>Pay with Cash</div>
          <div style={{ fontSize: 13, color: "#64748B" }}>Pay directly to your driver</div>
        </div>
      </button>

      {/* Top up shortcut */}
      {walletBalance < (couponData?.final_amount || paymentModal.final_fare || paymentModal.estimated_fare) && (
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#64748B" }}>
          Low balance?{" "}
          <a href="/dashboard/wallet" style={{ color: "var(--accent)", fontWeight: 700, textDecoration: "none" }}>
            Top up your wallet →
          </a>
        </p>
      )}
    </div>
  </div>
)}

          {/*  ACTIVE RIDE CARD  */}
          {activeRide && <RideWaitingCard ride={activeRide} />}

          {/* Page header */}
          <div className="page-header" style={{ marginTop: activeRide ? 32 : 0 }}>
            <div>
              <div className="page-title">My Rides</div>
              <div className="page-subtitle">Click any ride to see full details</div>
            </div>
          </div>

          {/* Stat chips */}
          {!loading && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 28 }}>
              {[
                { label: "Total Rides", value: rides.length, color: "#4F86C6" },
                { label: "Completed", value: completed, color: "#3A8523" },
                { label: "Active", value: active, color: "var(--accent)" },
              ].map(s => (
                <div key={s.label} style={{ background: "#fff", borderRadius: 16, padding: "22px 24px", border: "1px solid #F1F5F9", boxShadow: "0 4px 16px rgba(16,24,40,0.04)", borderTop: `3px solid ${s.color}` }}>
                  <p style={{ margin: "0 0 8px", color: "#64748B", fontSize: 13, fontWeight: 500 }}>{s.label}</p>
                  <h2 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: "var(--navy)" }}>{s.value}</h2>
                </div>
              ))}
            </div>
          )}

          {/* Skeleton */}
          {loading && (
            <div className="form-card">
              {[0, 1, 2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom: 12 }} />)}
            </div>
          )}

          {/* Empty */}
          {!loading && rides.length === 0 && (
            <div style={{ background: "#fff", borderRadius: 20, padding: "60px 24px", textAlign: "center", border: "1px solid #F1F5F9" }}>
              <Car size={40} color="#E2E8F0" style={{ marginBottom: 16 }} />
              <h3 style={{ margin: "0 0 8px", color: "var(--navy)" }}>No rides yet</h3>
              <p style={{ color: "#64748B", margin: 0 }}>Your booked rides will appear here.</p>
            </div>
          )}

          {/*  RIDE LIST  */}
          {rides.map(ride => {
            const s = statusColors[ride.ride_status] || statusColors.requested;
            const isSelected = selectedRide?.id === ride.id;
            return (
              <div
                key={ride.id}
                onClick={() => setSelectedRide(isSelected ? null : ride)}
                style={{
                  background: "#fff", borderRadius: 20, padding: "22px 24px",
                  border: `1.5px solid ${isSelected ? "var(--navy)" : "#F1F5F9"}`,
                  boxShadow: isSelected ? "0 8px 32px rgba(27,48,73,0.10)" : "0 4px 20px rgba(16,24,40,0.05)",
                  marginBottom: 12, cursor: "pointer",
                  transform: isSelected ? "translateY(-1px)" : "none",
                  transition: "all 0.2s",
                }}
              >
                {/* Row: number + status + arrow */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--accent-light)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Car size={18} color="var(--accent)" />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontFamily: "monospace", color: "#94A3B8", fontWeight: 600, letterSpacing: "0.5px" }}>
                        {ride.ride_number}
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--navy)" }}>
                        {ride.driver_name || "Driver not assigned yet"}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: s.bg, color: s.color, padding: "5px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
                      {ride.ride_status}
                    </span>
                    <ChevronRight size={18} color="#94A3B8" style={{ transform: isSelected ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
                  </div>
                </div>

                {/* Route preview */}
                <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, paddingTop: 3 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E" }} />
                    <div style={{ width: 1.5, height: 14, background: "#E2E8F0" }} />
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: "#374151", marginBottom: 10, lineHeight: 1.4 }}>{ride.pickup_address}</div>
                    <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.4 }}>{ride.drop_address}</div>
                  </div>
                </div>

                {/* Fare + distance */}
                <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "var(--navy)" }}>₹{ride.final_fare || ride.estimated_fare}</span>
                  <span style={{ fontSize: 13, color: "#94A3B8" }}>·</span>
                  <span style={{ fontSize: 13, color: "#64748B" }}>{ride.distance} km</span>
                  {ride.payment_status === "paid" && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#E8F5E9", color: "#3A8523", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, marginLeft: "auto" }}>
                      <CheckCircle size={11} /> Paid
                    </span>
                  )}
                </div>

                {/*  EXPANDED DETAIL PANEL  */}
                {isSelected && (
                  <div
                    onClick={e => e.stopPropagation()}
                    style={{ marginTop: 20, borderTop: "1px solid #F1F5F9", paddingTop: 20 }}
                  >
                    {/* Info grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                      <Detail
                        icon={<Calendar size={14} />}
                        label="Scheduled"
                        value={
                          formatDateTime(
                            ride.scheduled_at || ride.requested_at
                          )
                        }
                      />
                      <Detail icon={<Route size={14} />} label="Distance" value={`${ride.distance} km`} />
                      <Detail icon={<IndianRupee size={14} />} label="Est. Fare" value={`₹${ride.estimated_fare}`} />
                      {ride.final_fare && <Detail icon={<IndianRupee size={14} />} label="Final Fare" value={`₹${ride.final_fare}`} />}
                      <Detail icon={<CreditCard size={14} />} label="Payment" value={ride.payment_status || "Pending"} />
                      {ride.vehicle_number && <Detail icon={<Car size={14} />} label="Vehicle" value={ride.vehicle_number} />}
                      {ride.vehicle_model && <Detail icon={<Car size={14} />} label="Vehicle Model" value={ride.vehicle_model} />}
                    </div>

                    {/* Ride Timeline */}

                    <div
                      style={{
                        marginBottom: 20,
                      }}
                    >

                      <h3
                        style={{
                          margin: "0 0 14px",
                          fontSize: 16,
                          fontWeight: 700,
                          color: "var(--navy)"
                        }}
                      >
                        Ride Timeline
                      </h3>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 12
                        }}
                      >

                        <TimelineItem
                          icon={<Clock size={14} />}
                          label="Requested"
                          value={formatDateTime(ride.requested_at)}
                        />

                        {ride.accepted_at && (
                          <TimelineItem
                            icon={<CheckCircle size={14} />}
                            label="Accepted"
                            value={formatDateTime(ride.accepted_at)}
                          />
                        )}

                        {ride.started_at && (
                          <TimelineItem
                            icon={<Car size={14} />}
                            label="Ride Started"
                            value={formatDateTime(ride.started_at)}
                          />
                        )}

                        {ride.completed_at && (
                          <TimelineItem
                            icon={<CheckCircle size={14} />}
                            label="Ride Completed"
                            value={formatDateTime(ride.completed_at)}
                          />
                        )}

                      </div>

                    </div>

                    {ride.ride_status === "completed" &&
                      ride.payment_status !== "paid" && (
                        <div
                          style={{
                            marginBottom: "18px"
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Enter Coupon"
                            value={couponCode}
                            onChange={(e) =>
                              setCouponCode(
                                e.target.value
                              )}
                            style={{
                              padding: "12px",
                              width: "220px",
                              borderRadius: "10px",
                              border: "1px solid #ddd",
                              marginRight: "10px"
                            }}

                          />

                          <button
                            onClick={() =>
                              handleApplyCoupon(ride)
                            }
                            disabled={couponLoading}
                            style={{
                              padding: "12px 20px",
                              background: "#1B3049",
                              color: "#fff",
                              border: "none",
                              borderRadius: "10px",
                              cursor: "pointer"
                            }}
                          >
                            Apply Coupon
                          </button>
                          {couponData && (

                            <div
                              style={{
                                marginTop: "12px",
                                padding: "14px",
                                background: "#F0FDF4",
                                borderRadius: "10px"
                              }}
                            >

                              <p>

                                Discount :
                                ₹{couponData.coupon_discount}

                              </p>

                              <p>

                                Final Amount :

                                ₹{couponData.final_amount}

                              </p>

                            </div>

                          )}
                        </div>
                      )}

                    {/* Actions */}
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      {ride.ride_status === "completed" && ride.payment_status !== "paid" && (
                        <button
                          onClick={() => openPaymentModal(ride)}
                          style={{ padding: "12px 22px", background: "var(--navy)", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
                        >
                          <CreditCard size={16} /> Pay Now — ₹{couponData?.final_amount || ride.final_fare || ride.estimated_fare}
                        </button>
                      )}
                      {["requested", "accepted"].includes(ride.ride_status) && (
                        <button
                          onClick={() => handleCancelRide(ride.id)}
                          style={{ padding: "12px 22px", background: "#FFEBEE", color: "#F44336", border: "1px solid #FECACA", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}
                        >
                          Cancel Ride
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

        </DashboardLayout>
      </RoleProtected>
    </ProtectedRoute>
  );
}

//  Detail chip inside expanded panel 
function Detail({ icon, label, value }) {
  return (
    <div style={{ background: "#F8FAFC", borderRadius: 12, padding: "12px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94A3B8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#0F172A", wordBreak: "break-word", lineHeight: 1.5 }}>{value || "—"}</div>
    </div>
  );
}
function TimelineItem({ icon, label, value }) {

  return (

    <div
      style={{
        background: "#F8FAFC",
        borderRadius: 12,
        padding: "14px 18px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        border: "1px solid #E2E8F0"
      }}
    >

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10
        }}
      >
        {icon}

        <span
          style={{
            fontWeight: 600,
            color: "#475569"
          }}
        >
          {label}
        </span>

      </div>

      <span
        style={{
          fontWeight: 700,
          color: "#0F172A"
        }}
      >
        {value || "-"}
      </span>

    </div>

  );

}

//  Active Ride Waiting Card 
function RideWaitingCard({ ride }) {
  if (!ride) return null;

  const STATUS = {
    requested: { title: "Searching for a driver...", sub: "Your request has been sent to all drivers. OTP will appear the moment someone accepts.", color: "#F59E0B", pulse: true },
    accepted: { title: "Driver found!", sub: "Share the OTP below only when your driver arrives at your pickup location.", color: "#2563EB", pulse: false },
    started: { title: "Ride in progress", sub: "Your trip has started. Sit back and enjoy the journey.", color: "#16A34A", pulse: false },
  };
  const curr = STATUS[ride.ride_status] || STATUS.requested;

  return (
    <div style={{ background: "var(--navy)", borderRadius: 20, padding: "28px 32px", marginBottom: 8, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "rgba(206,106,108,0.08)", top: -100, right: -60, pointerEvents: "none" }} />

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20, position: "relative", zIndex: 1 }}>
        <div style={{ position: "relative", width: 18, height: 18, flexShrink: 0 }}>
          {curr.pulse && <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: curr.color, opacity: 0.3, animation: "ping 1.5s infinite" }} />}
          <div style={{ position: "relative", width: 18, height: 18, borderRadius: "50%", background: curr.color }} />
        </div>
        <div>
          <h2 style={{ margin: 0, color: "#fff", fontSize: 22, fontWeight: 800 }}>{curr.title}</h2>
          <p style={{ margin: "6px 0 0", color: "#94A3B8", fontSize: 14, lineHeight: 1.6, maxWidth: 560 }}>{curr.sub}</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: ride.ride_status === "accepted" ? 20 : 0, position: "relative", zIndex: 1 }}>
        <InfoChip icon={<MapPin size={14} />} label="Pickup" value={ride.pickup_address} />
        <InfoChip icon={<Navigation size={14} />} label="Drop" value={ride.drop_address} />
        {ride.driver_name && <InfoChip icon={<Car size={14} />} label="Driver" value={`${ride.driver_name}${ride.vehicle_number ? " · " + ride.vehicle_number : ""}`} />}
        {/* {ride.driver_phone && <InfoChip icon={<Phone size={14} />} label="Phone" value={ride.driver_phone} />} */}
      </div>

      {ride.ride_status === "accepted" && ride.ride_otp && (
        <div style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 16, padding: "22px 28px", textAlign: "center", position: "relative", zIndex: 1 }}>
          <p style={{ color: "#94A3B8", fontSize: 12, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 10px" }}>Your Ride OTP</p>
          <div style={{ fontSize: 52, fontWeight: 800, color: "#fff", letterSpacing: "14px", fontFamily: "monospace", lineHeight: 1 }}>{ride.ride_otp}</div>
          <p style={{ color: "#64748B", fontSize: 13, margin: "12px 0 0" }}>Share only with your driver at pickup</p>
        </div>
      )}
      <style>{`@keyframes ping { 75%,100% { transform:scale(2); opacity:0; } }`}</style>
    </div>
  );
}

function InfoChip({ icon, label, value }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748B", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>
        {icon} {label}
      </div>
      <div style={{ color: "#E2E8F0", fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}>{value || "—"}</div>
    </div>
  );
}