"use client";

import { useEffect, useState, useCallback } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";

import { getDriverTrips } from "@/services/rideService";

import {
  MapPin,
  Navigation,
  Car,
  Phone,
  Route,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  Calendar,
  User,
  IndianRupee,
} from "lucide-react";

export default function MyTripsPage() {

  const [trips, setTrips] = useState([]);

  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState(null);

  const [selectedTrip, setSelectedTrip] =
    useState(null);

  const formatDateTime = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleString(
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

  const showToast = (type, msg) => {

    setToast({
      type,
      msg,
    });

    setTimeout(() => {

      setToast(null);

    }, 3000);

  };

  const fetchTrips = useCallback(async () => {

    try {

      const response =
        await getDriverTrips();

      setTrips(
        response.data.data || []
      );

    }

    catch (err) {

      console.log(err);

      showToast(
        "error",
        "Unable to fetch trips"
      );

    }

    finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    fetchTrips();

  }, [fetchTrips]);

  useEffect(() => {

    const interval =
      setInterval(() => {

        fetchTrips();

      }, 5000);

    return () => clearInterval(interval);

  }, [fetchTrips]);

  useEffect(() => {

    if (selectedTrip) {

      const updated =
        trips.find(
          trip => trip.id === selectedTrip.id
        );

      if (updated) {

        setSelectedTrip(updated);

      }

    }

  }, [trips]);

  const completedTrips =
    trips.filter(
      trip =>
        trip.ride_status === "completed"
    ).length;

  const activeTrips =
    trips.filter(
      trip =>
        trip.ride_status === "accepted" ||
        trip.ride_status === "started"
    ).length;

  const totalEarnings =
    trips
      .filter(
        trip =>
          trip.ride_status === "completed"
      )
      .reduce(
        (sum, trip) =>
          sum +
          Number(
            trip.driver_earning || 0
          ),
        0
      );

  const activeTrip =
    trips.find(
      trip =>
        trip.ride_status === "accepted" ||
        trip.ride_status === "started"
    );

  const statusColors = {

    requested: {
      bg: "#FFF3CD",
      color: "#FF9800",
    },

    accepted: {
      bg: "#E3F2FD",
      color: "#2196F3",
    },

    started: {
      bg: "#F3E5F5",
      color: "#9C27B0",
    },

    completed: {
      bg: "#E8F5E9",
      color: "#3A8523",
    },

    cancelled: {
      bg: "#FFEBEE",
      color: "#F44336",
    },

  };

  return (

    <ProtectedRoute>

      <RoleProtected
        allowedRoles={["driver"]}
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
                padding: "14px 22px",
                borderRadius: 12,
                background:
                  toast.type === "success"
                    ? "#F0FDF4"
                    : "#FFF1EE",
                color:
                  toast.type === "success"
                    ? "#15803D"
                    : "#DC2626",
                border:
                  toast.type === "success"
                    ? "1px solid #BBF7D0"
                    : "1px solid #FECACA",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontWeight: 600,
              }}
            >

              {toast.type === "success"

                ?

                <CheckCircle size={18} />

                :

                <XCircle size={18} />

              }

              {toast.msg}

            </div>

          )}

          {activeTrip &&

            <ActiveTripCard
              trip={activeTrip}
            />

          }

          <div
            className="page-header"
            style={{
              marginTop:
                activeTrip ? 30 : 0
            }}
          >

            <div>

              <div
                className="page-title"
              >
                My Trips
              </div>

              <div
                className="page-subtitle"
              >
                View all trips assigned to you
              </div>

            </div>

          </div>

          {!loading && (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(4,1fr)",
                gap: 20,
                marginBottom: 28,
              }}
            >

              {[
                {
                  label: "Total Trips",
                  value: trips.length,
                  color: "#4F86C6",
                },

                {
                  label: "Completed",
                  value: completedTrips,
                  color: "#3A8523",
                },

                {
                  label: "Active",
                  value: activeTrips,
                  color: "#F59E0B",
                },

                {
                  label: "Earnings",
                  value:
                    "₹" +
                    totalEarnings,
                  color: "#10B981",
                },

              ].map(card => (

                <div
                  key={card.label}
                  style={{
                    background: "#fff",
                    borderRadius: 18,
                    padding: 24,
                    borderTop:
                      `3px solid ${card.color}`,
                    boxShadow:
                      "0 5px 20px rgba(0,0,0,.05)",
                  }}
                >

                  <p
                    style={{
                      color: "#64748B",
                      margin: 0,
                      fontSize: 13,
                    }}
                  >
                    {card.label}
                  </p>

                  <h2
                    style={{
                      marginTop: 10,
                      marginBottom: 0,
                      color: "var(--navy)",
                      fontWeight: 800,
                    }}
                  >
                    {card.value}
                  </h2>

                </div>

              ))}

            </div>

          )}
          {trips.map((trip) => {
            const s =
              statusColors[trip.ride_status] ||
              statusColors.requested;

            const isSelected =
              selectedTrip?.id === trip.id;

            return (
              <div
                key={trip.id}
                onClick={() =>
                  setSelectedTrip(
                    isSelected ? null : trip
                  )
                }
                style={{
                  background: "#fff",
                  borderRadius: 20,
                  padding: "22px 24px",
                  border: `1.5px solid ${isSelected
                      ? "var(--navy)"
                      : "#F1F5F9"
                    }`,
                  boxShadow: isSelected
                    ? "0 8px 32px rgba(27,48,73,0.10)"
                    : "0 4px 20px rgba(16,24,40,0.05)",
                  marginBottom: 14,
                  cursor: "pointer",
                  transition: "0.2s",
                }}
              >
                {/* HEADER */}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "center",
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
                        alignItems: "center",
                        justifyContent: "center",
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
                          fontFamily: "monospace",
                          color: "#94A3B8",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {trip.ride_number}
                      </div>

                      <div
                        style={{
                          fontWeight: 700,
                          color: "var(--navy)",
                        }}
                      >
                        {trip.customer_name}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        background: s.bg,
                        color: s.color,
                        padding:
                          "5px 12px",
                        borderRadius: 999,
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {trip.ride_status}
                    </span>

                    <ChevronRight
                      size={18}
                      color="#94A3B8"
                      style={{
                        transform:
                          isSelected
                            ? "rotate(90deg)"
                            : "none",
                      }}
                    />
                  </div>
                </div>

                {/* ROUTE */}

                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#22C55E",
                      }}
                    />

                    <div
                      style={{
                        width: 2,
                        height: 18,
                        background: "#CBD5E1",
                      }}
                    />

                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background:
                          "var(--accent)",
                      }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        marginBottom: 8,
                      }}
                    >
                      {trip.pickup_address}
                    </div>

                    <div>
                      {trip.drop_address}
                    </div>
                  </div>
                </div>

                {/* SUMMARY */}

                <div
                  style={{
                    display: "flex",
                    gap: 20,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      color: "var(--navy)",
                    }}
                  >
                    ₹
                    {trip.final_fare ||
                      trip.estimated_fare}
                  </span>

                  <span>
                    {trip.distance} km
                  </span>

                  {/* <span>
                    {trip.duration} mins
                  </span> */}
                </div>

                {/* DETAILS */}

                {isSelected && (
                  <div
                    style={{
                      marginTop: 22,
                      borderTop:
                        "1px solid #E2E8F0",
                      paddingTop: 20,
                    }}
                    onClick={(e) =>
                      e.stopPropagation()
                    }
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "1fr 1fr",
                        gap: 12,
                        marginBottom: 20,
                      }}
                    >
                      <Detail
                        icon={
                          <User size={14} />
                        }
                        label="Customer"
                        value={
                          trip.customer_name
                        }
                      />

                      <Detail
                        icon={
                          <Phone size={14} />
                        }
                        label="Phone"
                        value={
                          trip.customer_phone
                        }
                      />

                      <Detail
                        icon={
                          <Route size={14} />
                        }
                        label="Distance"
                        value={`${trip.distance} km`}
                      />

                      {/* <Detail
                        icon={
                          <Clock size={14} />
                        }
                        label="Duration"
                        value={`${trip.duration} mins`}
                      /> */}

                      <Detail
                        icon={
                          <IndianRupee
                            size={14}
                          />
                        }
                        label="Fare"
                        value={`₹${trip.final_fare ||
                          trip.estimated_fare
                          }`}
                      />

                      <Detail
                        icon={
                          <Calendar
                            size={14}
                          />
                        }
                        label="Scheduled"
                        value={formatDateTime(
                          trip.scheduled_at
                        )}
                      />
                    </div>

                    <h3
                      style={{
                        marginBottom: 14,
                      }}
                    >
                      Ride Timeline
                    </h3>

                    <div
                      style={{
                        display: "flex",
                        flexDirection:
                          "column",
                        gap: 10,
                        marginBottom: 20,
                      }}
                    >
                      <TimelineItem
                        icon={
                          <Clock size={14} />
                        }
                        label="Requested"
                        value={formatDateTime(
                          trip.requested_at
                        )}
                      />

                      {trip.accepted_at && (
                        <TimelineItem
                          icon={
                            <CheckCircle
                              size={14}
                            />
                          }
                          label="Accepted"
                          value={formatDateTime(
                            trip.accepted_at
                          )}
                        />
                      )}

                      {trip.started_at && (
                        <TimelineItem
                          icon={
                            <Car size={14} />
                          }
                          label="Started"
                          value={formatDateTime(
                            trip.started_at
                          )}
                        />
                      )}

                      {trip.completed_at && (
                        <TimelineItem
                          icon={
                            <CheckCircle
                              size={14}
                            />
                          }
                          label="Completed"
                          value={formatDateTime(
                            trip.completed_at
                          )}
                        />
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      {["accepted"].includes(
                        trip.ride_status
                      ) && (
                          <button
                            style={{
                              padding:
                                "12px 20px",
                              background:
                                "var(--navy)",
                              color: "#fff",
                              border: "none",
                              borderRadius: 10,
                              cursor: "pointer",
                            }}
                          >
                            Verify OTP
                          </button>
                        )}

                      {trip.ride_status ===
                        "started" && (
                          <button
                            style={{
                              padding:
                                "12px 20px",
                              background:
                                "#16A34A",
                              color: "#fff",
                              border: "none",
                              borderRadius: 10,
                              cursor: "pointer",
                            }}
                          >
                            Complete Ride
                          </button>
                        )}

                      {[
                        "requested",
                        "accepted",
                      ].includes(
                        trip.ride_status
                      ) && (
                          <button
                            onClick={() =>
                              handleCancelRide(
                                trip.id
                              )
                            }
                            style={{
                              padding:
                                "12px 20px",
                              background:
                                "#FEE2E2",
                              color: "#DC2626",
                              border:
                                "1px solid #FECACA",
                              borderRadius: 10,
                              cursor: "pointer",
                            }}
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

// ─────────────────────────────────────────────
// Detail Card
// ─────────────────────────────────────────────
function Detail({ icon, label, value }) {
  return (
    <div
      style={{
        background: "#F8FAFC",
        borderRadius: 12,
        padding: "12px 14px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "#94A3B8",
          fontSize: 11,
          fontWeight: 700,
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {icon}
        {label}
      </div>

      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: "#0F172A",
          wordBreak: "break-word",
        }}
      >
        {value || "-"}
      </div>
    </div>
  );
}
function TimelineItem({ icon, label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#F8FAFC",
        border: "1px solid #E2E8F0",
        borderRadius: 12,
        padding: "14px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {icon}

        <span
          style={{
            fontWeight: 600,
            color: "#475569",
          }}
        >
          {label}
        </span>
      </div>

      <span
        style={{
          fontWeight: 700,
          color: "#0F172A",
        }}
      >
        {value || "-"}
      </span>
    </div>
  );
}
function DriverActiveTripCard({ ride }) {
  if (!ride) return null;

  const STATUS = {
    accepted: {
      title: "Pickup Assigned",
      sub: "Reach the customer's pickup location.",
      color: "#2563EB",
    },

    started: {
      title: "Trip In Progress",
      sub: "Drive safely to the destination.",
      color: "#16A34A",
    },
  };

  const current = STATUS[ride.ride_status];

  if (!current) return null;

  return (
    <div
      style={{
        background: "var(--navy)",
        borderRadius: 20,
        padding: "28px 32px",
        marginBottom: 24,
        color: "#fff",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        {current.title}
      </h2>

      <p
        style={{
          marginTop: 8,
          color: "#CBD5E1",
        }}
      >
        {current.sub}
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 20,
        }}
      >
        <InfoChip
          icon={<User size={14} />}
          label="Customer"
          value={ride.customer_name}
        />

        <InfoChip
          icon={<Phone size={14} />}
          label="Phone"
          value={ride.customer_phone}
        />

        <InfoChip
          icon={<MapPin size={14} />}
          label="Pickup"
          value={ride.pickup_address}
        />

        <InfoChip
          icon={<Navigation size={14} />}
          label="Drop"
          value={ride.drop_address}
        />

        <InfoChip
          icon={<IndianRupee size={14} />}
          label="Fare"
          value={`₹${ride.final_fare || ride.estimated_fare}`}
        />

        <InfoChip
          icon={<Route size={14} />}
          label="Distance"
          value={`${ride.distance} km`}
        />
      </div>
    </div>
  );
}
function InfoChip({ icon, label, value }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.08)",
        borderRadius: 12,
        padding: "12px 16px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "#CBD5E1",
          fontSize: 11,
          fontWeight: 700,
          marginBottom: 6,
        }}
      >
        {icon}
        {label}
      </div>

      <div
        style={{
          color: "#fff",
          fontSize: 14,
          fontWeight: 600,
          lineHeight: 1.5,
        }}
      >
        {value || "-"}
      </div>
    </div>
  );
}