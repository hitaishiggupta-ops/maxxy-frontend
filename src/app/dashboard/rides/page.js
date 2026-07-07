"use client";

import { useEffect, useState, useCallback } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import {
  getAllRides,
  getDashboardStats,
  cancelRideByAdmin
} from "@/services/dashboardService";

import {
  Car,
  User,
  Phone,
  MapPin,
  Navigation,
  Route,
  Calendar,
  IndianRupee,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
} from "lucide-react";

export default function RidesPage() {

  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [selectedRide, setSelectedRide] =
    useState(null);

  const [toast, setToast] =
    useState(null);

  const statusColors = {

    requested: {
      bg: "#FFF3CD",
      color: "#F59E0B",
    },

    accepted: {
      bg: "#E3F2FD",
      color: "#2563EB",
    },

    started: {
      bg: "#F3E5F5",
      color: "#9333EA",
    },

    completed: {
      bg: "#E8F5E9",
      color: "#16A34A",
    },

    cancelled: {
      bg: "#FDECEC",
      color: "#DC2626",
    },

  };

  const showToast = (type, msg) => {

    setToast({
      type,
      msg,
    });

    setTimeout(() => {
      setToast(null);
    }, 3000);

  };
  const loadDashboardStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const loadRides = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      // Fetch rides and dashboard stats together
      const [ridesRes, statsRes] = await Promise.all([
        getAllRides(),
        getDashboardStats(),
      ]);

      const newRides = ridesRes.data.data || [];

      setRides((prevRides) => {
        if (JSON.stringify(prevRides) === JSON.stringify(newRides)) {
          return prevRides;
        }

        return newRides;
      });

      setStats(statsRes.data.data);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRides();
  }, [loadRides]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadRides(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [loadRides]);
  useEffect(() => {

    if (selectedRide) {

      const updatedRide =
        rides.find(
          ride =>
            ride.id ===
            selectedRide.id
        );

      if (updatedRide) {
        setSelectedRide(
          updatedRide
        );
      }

    }

  }, [rides]);

  const handleCancel =
    async (rideId) => {

      try {

        await cancelRideByAdmin(rideId);

        showToast(
          "success",
          "Ride cancelled successfully"
        );

        await loadRides();

      } catch (error) {

        showToast(
          "error",
          error.response?.data?.message ||
          "Unable to cancel ride"
        );

      }

    };

  const formatDateTime = (date) => {

    if (!date)
      return "-";

    return new Date(date)
      .toLocaleString(
        "en-IN",
        {

          day: "2-digit",
          month: "short",
          year: "numeric",

          hour: "2-digit",
          minute: "2-digit",

          hour12: true,

        }
      );

  };
  return (

    <RoleProtected
      allowedRoles={["admin"]}
    >

      <DashboardLayout>

        {/* Toast */}

        {toast && (

          <div
            style={{
              position: "fixed",
              top: 24,
              right: 24,
              zIndex: 999,

              background:
                toast.type === "success"
                  ? "#ECFDF5"
                  : "#FEF2F2",

              color:
                toast.type === "success"
                  ? "#15803D"
                  : "#DC2626",

              border:
                `1px solid ${toast.type === "success"
                  ? "#BBF7D0"
                  : "#FECACA"
                }`,

              padding: "14px 18px",
              borderRadius: 12,

              display: "flex",
              alignItems: "center",
              gap: 10,

              boxShadow:
                "0 8px 25px rgba(0,0,0,.08)",
            }}
          >

            {toast.type === "success"
              ? <CheckCircle size={18} />
              : <XCircle size={18} />
            }

            {toast.msg}

          </div>

        )}

        {/* Header */}

        <div className="page-header">

          <div>

            <div className="page-title">
              Ride Management
            </div>

            <div className="page-subtitle">
              View every ride across the platform
            </div>

          </div>

        </div>

        {/* Statistics */}

        {!loading && (

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(5,1fr)",
              gap: 20,
              marginBottom: 28,
            }}
          >

            {[
              {
                label: "Total",
                value: stats?.total_rides ?? 0,
                color: "#2563EB",
              },
              {
                label: "Active",
                value: stats?.active_rides ?? 0,
                color: "#F59E0B",
              },
              {
                label: "Completed",
                value: stats?.completed_rides ?? 0,
                color: "#16A34A",
              },
              {
                label: "Cancelled",
                value: stats?.cancelled_rides ?? 0,
                color: "#DC2626",
              },
              {
                label: "Revenue",
                value: `₹${Number(
                  stats?.total_revenue ?? 0
                ).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`,
                color: "#7C3AED",
              },
            ].map(card => (

              <div

                key={card.label}

                style={{
                  background: "#fff",

                  borderRadius: 18,

                  padding: 22,

                  borderTop:
                    `3px solid ${card.color}`,

                  boxShadow:
                    "0 4px 18px rgba(0,0,0,.05)",
                }}
              >

                <div
                  style={{
                    color: "#64748B",
                    fontSize: 13,
                  }}
                >
                  {card.label}
                </div>

                <h2
                  style={{
                    marginTop: 8,
                    marginBottom: 0,
                    color: "var(--navy)",
                    fontSize: 30,
                  }}
                >
                  {card.value}
                </h2>

              </div>

            ))}

          </div>

        )}

        {/* Loading */}

        {loading && (

          <div className="form-card">

            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />

          </div>

        )}

        {/* Empty */}

        {!loading &&
          rides.length === 0 && (

            <div
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: "60px",
                textAlign: "center",
              }}
            >

              <Car
                size={42}
                color="#CBD5E1"
              />

              <h3>No rides found</h3>

            </div>

          )}

        {/* Ride Cards */}

        {!loading &&
          rides.map((ride) => {

            const status =
              statusColors[
              ride.ride_status
              ];

            const expanded =
              selectedRide?.id ===
              ride.id;

            return (

              <div

                key={ride.id}

                onClick={() =>
                  setSelectedRide(

                    expanded
                      ? null
                      : ride

                  )
                }

                style={{

                  background: "#fff",

                  borderRadius: 20,

                  padding: 22,

                  marginBottom: 16,

                  cursor: "pointer",

                  border:

                    expanded

                      ? "2px solid var(--navy)"

                      : "1px solid #E5E7EB",

                  transition:
                    ".2s",

                }}
              >

                {/* Top */}

                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "space-between",
                    alignItems: "center",
                  }}
                >

                  <div
                    style={{
                      display: "flex",
                      gap: 15,
                    }}
                  >

                    <div
                      style={{
                        width: 42,
                        height: 42,

                        borderRadius: 12,

                        background:
                          "var(--accent-light)",

                        display: "flex",

                        justifyContent:
                          "center",

                        alignItems:
                          "center",
                      }}
                    >

                      <Car
                        size={18}
                        color="var(--accent)"
                      />

                    </div>

                    <div>

                      <div
                        style={{
                          fontFamily:
                            "monospace",
                          fontSize: 11,
                          color: "#94A3B8",
                        }}
                      >
                        {ride.ride_number}
                      </div>

                      <div
                        style={{
                          fontWeight: 700,
                          color:
                            "var(--navy)",
                        }}
                      >
                        {ride.customer_name}
                      </div>

                    </div>

                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems:
                        "center",
                    }}
                  >

                    <span

                      style={{

                        background:
                          status.bg,

                        color:
                          status.color,

                        padding:
                          "6px 12px",

                        borderRadius:
                          999,

                        fontSize: 12,

                        fontWeight: 700,

                      }}

                    >

                      {ride.ride_status}

                    </span>

                    <ChevronRight

                      size={18}

                      color="#94A3B8"

                      style={{
                        transform:
                          expanded
                            ? "rotate(90deg)"
                            : "none",

                        transition:
                          ".2s",
                      }}

                    />

                  </div>

                </div>

                {/* Route */}

                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    marginTop: 18,
                  }}
                >

                  <div
                    style={{
                      display: "flex",
                      flexDirection:
                        "column",
                      alignItems:
                        "center",
                    }}
                  >

                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius:
                          "50%",
                        background:
                          "#22C55E",
                      }}
                    />

                    <div
                      style={{
                        width: 2,
                        height: 18,
                        background:
                          "#CBD5E1",
                      }}
                    />

                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius:
                          "50%",
                        background:
                          "#2563EB",
                      }}
                    />

                  </div>

                  <div
                    style={{
                      flex: 1,
                    }}
                  >

                    <div>
                      {ride.pickup_address}
                    </div>

                    <div
                      style={{
                        marginTop: 10,
                      }}
                    >
                      {ride.drop_address}
                    </div>

                  </div>

                </div>

                <div
                  style={{
                    marginTop: 18,

                    display: "flex",

                    alignItems:
                      "center",

                    gap: 20,
                  }}
                >

                  <strong>
                    ₹
                    {ride.final_fare ||
                      ride.estimated_fare}
                  </strong>

                  <span>
                    {ride.distance} km
                  </span>

                  <span>
                    {ride.duration}
                  </span>

                </div>
                {/* ================= Ride Details ================= */}

                {expanded && (
                  <div
                    style={{
                      marginTop: 24,
                      background: "#fff",
                      borderRadius: 18,
                      padding: 24,
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 20,
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            margin: 0,
                            color: "var(--navy)",
                          }}
                        >
                          Ride Details
                        </h2>

                        <p
                          style={{
                            marginTop: 5,
                            color: "#64748B",
                          }}
                        >
                          {selectedRide.ride_number}
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedRide(null)}
                        style={{
                          border: "none",
                          background: "#F1F5F9",
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          cursor: "pointer",
                          fontWeight: "bold",
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    {/* Ride Info */}

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2,1fr)",
                        gap: 18,
                      }}
                    >
                      <Detail
                        label="Customer"
                        value={selectedRide.customer_name}
                      />

                      <Detail
                        label="Driver"
                        value={
                          selectedRide.driver_name ||
                          "Not Assigned"
                        }
                      />

                      <Detail
                        label="Customer Phone"
                        value={
                          selectedRide.customer_phone
                        }
                      />

                      <Detail
                        label="Driver Phone"
                        value={
                          selectedRide.driver_phone ||
                          "-"
                        }
                      />

                      <Detail
                        label="Pickup"
                        value={
                          selectedRide.pickup_address
                        }
                      />

                      <Detail
                        label="Drop"
                        value={
                          selectedRide.drop_address
                        }
                      />

                      <Detail
                        label="Distance"
                        value={`${selectedRide.distance} km`}
                      />

                      <Detail
                        label="Duration"
                        value={`${selectedRide.duration} mins`}
                      />

                      <Detail
                        label="Estimated Fare"
                        value={`₹${selectedRide.estimated_fare}`}
                      />

                      <Detail
                        label="Final Fare"
                        value={`₹${selectedRide.final_fare ||
                          selectedRide.estimated_fare
                          }`}
                      />

                      <Detail
                        label="Payment"
                        value={
                          selectedRide.payment_status
                        }
                      />

                      <Detail
                        label="Vehicle"
                        value={
                          selectedRide.vehicle_number ||
                          "-"
                        }
                      />
                    </div>

                    {/* Timeline */}

                    <div
                      style={{
                        marginTop: 35,
                      }}
                    >
                      <h3
                        style={{
                          marginBottom: 18,
                          color: "var(--navy)",
                        }}
                      >
                        Ride Timeline
                      </h3>

                      <TimelineItem
                        title="Requested"
                        time={selectedRide.requested_at}
                      />

                      {selectedRide.accepted_at && (
                        <TimelineItem
                          title="Accepted"
                          time={selectedRide.accepted_at}
                        />
                      )}

                      {selectedRide.started_at && (
                        <TimelineItem
                          title="Started"
                          time={selectedRide.started_at}
                        />
                      )}

                      {selectedRide.completed_at && (
                        <TimelineItem
                          title="Completed"
                          time={selectedRide.completed_at}
                        />
                      )}

                      {selectedRide.cancelled_at && (
                        <TimelineItem
                          title="Cancelled"
                          time={selectedRide.cancelled_at}
                        />
                      )}
                    </div>

                    {/* Cancel Button */}

                    {selectedRide.ride_status !==
                      "completed" &&
                      selectedRide.ride_status !==
                      "cancelled" && (
                        <button
                          className="danger-btn"
                          style={{
                            marginTop: 30,
                          }}
                          onClick={() =>
                            handleCancel(
                              selectedRide.id
                            )
                          }
                        >
                          Cancel Ride
                        </button>
                      )}
                  </div>
                )}

              </div>

            );

          })}

      </DashboardLayout>

    </RoleProtected>

  );

}

function Detail({
  label,
  value,
}) {
  return (
    <div
      style={{
        background: "#F8FAFC",
        padding: 16,
        borderRadius: 12,
      }}
    >
      <div
        style={{
          color: "#64748B",
          fontSize: 12,
          marginBottom: 5,
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontWeight: 600,
          color: "#1E293B",
        }}
      >
        {value || "-"}
      </div>
    </div>
  );
}

function TimelineItem({
  title,
  time,
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent:
          "space-between",
        padding: "14px 18px",
        border: "1px solid #E2E8F0",
        borderRadius: 10,
        marginBottom: 10,
      }}
    >
      <span
        style={{
          fontWeight: 600,
        }}
      >
        {title}
      </span>

      <span>
        {time
          ? new Date(
            time
          ).toLocaleString("en-IN")
          : "-"}
      </span>
    </div>
  );
}