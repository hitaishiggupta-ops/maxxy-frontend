"use client";

import { useEffect, useState, useCallback } from "react";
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

// Greeting based on time of day
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export default function DashboardPage() {
  const { user } = useAuth();

  const [stats,        setStats]        = useState(null);
  const [customerStats,setCustomerStats]= useState(null);
  const [activeRide,   setActiveRide]   = useState(null);
  const [driverStats,  setDriverStats]  = useState(null);
  const [recentRides,  setRecentRides]  = useState([]);
  const [loading,      setLoading]      = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data.data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, []);

  const fetchRecentRides = useCallback(async () => {
    try {
      const res = await getAllRides();
      setRecentRides((res.data.data || []).slice(0, 5));
    } catch (e) { console.log(e); }
  }, []);

  const fetchCustomerStats = useCallback(async () => {
    try {
      const res = await getCustomerDashboardStats();
      setCustomerStats(res.data.data.stats);
      setActiveRide(res.data.data.activeRide);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, []);

  const fetchDriverStats = useCallback(async () => {
    try {
      const res = await getDriverDashboardStats();
      setDriverStats(res.data.data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if      (user?.type === "admin")    { fetchStats(); fetchRecentRides(); }
    else if (user?.type === "customer") { fetchCustomerStats(); }
    else if (user?.type === "driver")   { fetchDriverStats(); }
    else                                { setLoading(false); }
  }, [user]);

  // Customer — poll every 5s for active ride updates
  useEffect(() => {
    if (user?.type !== "customer") return;
    const interval = setInterval(fetchCustomerStats, 5000);
    return () => clearInterval(interval);
  }, [user, fetchCustomerStats]);

  return (
    <ProtectedRoute>
      <DashboardLayout>

        {loading && (
          <div className="form-card">
            {[0,1,2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom:12 }}/>)}
          </div>
        )}

        {/* ══════════════════════ ADMIN ══════════════════════ */}
        {user?.type === "admin" && stats && (
          <>
            <Greeting user={user} />

            {/* Quick stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:24 }}>
              <DashboardCard title="Total Users"      value={stats.total_users}      className="stats-users"    icon={Users}       />
              <DashboardCard title="Total Drivers"    value={stats.total_drivers}    className="stats-drivers"  icon={Truck}       />
              <DashboardCard title="Online Drivers"   value={stats.online_drivers}   className="stats-drivers"  icon={Radio}       />
              <DashboardCard title="Total Rides"      value={stats.total_rides}      className="stats-rides"    icon={Route}       />
              <DashboardCard title="Completed Rides"  value={stats.completed_rides}  className="stats-rides"    icon={CheckCircle2}/>
              <DashboardCard title="Revenue"          value={`₹${Number(stats.total_revenue||0).toLocaleString()}`} className="stats-revenue" icon={IndianRupee}/>
            </div>

            {/* Recent rides */}
            <div style={{ background:"#fff", borderRadius:20, padding:"24px 28px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div>
                  <h3 style={{ margin:0, fontSize:17, fontWeight:700, color:"var(--navy)" }}>Recent Rides</h3>
                  <p style={{ margin:0, fontSize:13, color:"#64748B" }}>Last 5 transactions across the platform</p>
                </div>
                <Link href="/dashboard/rides" style={{ display:"flex", alignItems:"center", gap:6, color:"var(--accent)", fontSize:14, fontWeight:600, textDecoration:"none" }}>
                  View all <ArrowRight size={15}/>
                </Link>
              </div>

              {recentRides.length === 0 ? (
                <div className="empty-state"><p>No rides yet.</p></div>
              ) : (
                <table className="theme-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign:"left", paddingLeft:16 }}>Ride No.</th>
                      <th>Customer</th>
                      <th>Driver</th>
                      <th>Status</th>
                      <th>Fare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRides.map((ride) => (
                      <tr key={ride.id}>
                        <td style={{ textAlign:"left", paddingLeft:16, fontFamily:"monospace", fontSize:13, color:"var(--text-muted)" }}>
                          {ride.ride_number}
                        </td>
                        <td>{ride.customer_name}</td>
                        <td>{ride.driver_name || "—"}</td>
                        <td>
                          <span className={`status-chip status-${ride.ride_status}`}>
                            <span className="status-dot"/>
                            {ride.ride_status}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color:"var(--navy)" }}>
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

        {/* ══════════════════════ CUSTOMER ══════════════════════ */}
        {user?.type === "customer" && customerStats && (
          <>
            <Greeting user={user} />

            {/* Active ride banner — shows only when a ride is in progress */}
            {activeRide && <ActiveRideBanner ride={activeRide}/>}

            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:20, marginBottom:24 }}>
              <DashboardCard title="Total Rides"  value={customerStats.total_rides}   className="stats-rides"    icon={Route}      />
              <DashboardCard title="Completed"    value={customerStats.completed_rides}className="stats-revenue"  icon={CheckCircle2}/>
              <DashboardCard title="Cancelled"    value={customerStats.cancelled_rides}className="stats-cancelled"icon={XCircle}    />
              <DashboardCard title="Total Spent"  value={`₹${Number(customerStats.total_spent||0).toLocaleString()}`} className="stats-users" icon={Wallet}/>
            </div>

            {/* Quick actions */}
            <QuickActions links={[
              { href:"/dashboard/book-ride", icon:Car,        label:"Book a Ride",   desc:"Find and book a ride instantly"   },
              { href:"/dashboard/my-rides",  icon:Route,      label:"My Rides",      desc:"View and track your trips"        },
              { href:"/dashboard/wallet",    icon:Wallet,     label:"My Wallet",     desc:"Add money and track spending"     },
              { href:"/dashboard/payments",  icon:IndianRupee,label:"Payments",      desc:"View all payment history"         },
            ]}/>
          </>
        )}

        {/* ══════════════════════ DRIVER ══════════════════════ */}
        {user?.type === "driver" && driverStats && (
          <>
            <Greeting user={user} />

            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:24 }}>
              <DashboardCard title="Total Rides"    value={driverStats.total_rides}     className="stats-rides"    icon={Route}      />
              <DashboardCard title="Completed"      value={driverStats.completed_rides}  className="stats-revenue"  icon={CheckCircle2}/>
              <DashboardCard title="Cancelled"      value={driverStats.cancelled_rides}  className="stats-cancelled"icon={XCircle}    />
              <DashboardCard title="Active Rides"   value={driverStats.active_rides}     className="stats-drivers"  icon={Activity}   />
              <DashboardCard title="Total Earnings" value={`₹${Number(driverStats.total_earnings||0).toLocaleString()}`} className="stats-revenue" icon={Wallet}/>
            </div>

            {/* Quick actions */}
            <QuickActions links={[
              { href:"/dashboard/ride-requests", icon:Clock,        label:"Ride Requests",   desc:"See and accept open ride requests" },
              { href:"/dashboard/my-trips",      icon:Route,        label:"My Trips",        desc:"View your completed trips"        },
              { href:"/dashboard/earnings",      icon:TrendingUp,   label:"Earnings",        desc:"Track your income and history"    },
              { href:"/dashboard/vehicle-details",icon:Car,         label:"Vehicle Details", desc:"Manage your registered vehicle"   },
            ]}/>
          </>
        )}

      </DashboardLayout>
    </ProtectedRoute>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function Greeting({ user }) {
  return (
    <div style={{
      background:"var(--navy)",
      borderRadius:20,
      padding:"28px 32px",
      marginBottom:24,
      position:"relative",
      overflow:"hidden",
    }}>
      <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", background:"rgba(206,106,108,0.08)", top:-80, right:-60, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <p style={{ margin:"0 0 6px", color:"#94A3B8", fontSize:14, fontWeight:500 }}>
          {getGreeting()},
        </p>
        <h1 style={{ margin:"0 0 8px", color:"#fff", fontSize:32, fontWeight:800, letterSpacing:"-0.5px" }}>
          {user?.name}!!
        </h1>
        <p style={{ margin:0, color:"#64748B", fontSize:15 }}>
          {user?.type === "admin"    && "Here's an overview of your platform today."}
          {user?.type === "customer" && "Ready for your next ride? Everything's set."}
          {user?.type === "driver"   && "Check your pending ride requests and start earning."}
        </p>
      </div>
    </div>
  );
}

function DashboardCard({ title, value, className, icon: Icon }) {
  return (
    <div className={`dashboard-card ${className}`}
      style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
      <div>
        <p style={{ margin:0, color:"var(--text-muted)", fontSize:14, fontWeight:500 }}>{title}</p>
        <h2 style={{ marginTop:12, marginBottom:0, color:"#0F172A", fontSize:32, fontWeight:700 }}>
          {value ?? "—"}
        </h2>
      </div>
      {Icon && (
        <div style={{ width:42, height:42, borderRadius:12, background:"var(--accent-light)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <Icon size={20} color="var(--accent)"/>
        </div>
      )}
    </div>
  );
}

function QuickActions({ links }) {
  return (
    <div>
      <h3 style={{ margin:"0 0 14px", fontSize:16, fontWeight:700, color:"var(--navy)" }}>Quick Actions</h3>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {links.map(({ href, icon: Icon, label, desc }) => (
          <Link key={href} href={href} style={{ textDecoration:"none" }}>
            <div style={{
              background:"#fff", borderRadius:16, padding:"20px",
              border:"1px solid #F1F5F9",
              boxShadow:"0 4px 16px rgba(16,24,40,0.04)",
              cursor:"pointer", transition:"all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(16,24,40,0.08)"; e.currentTarget.style.borderColor="var(--accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="0 4px 16px rgba(16,24,40,0.04)"; e.currentTarget.style.borderColor="#F1F5F9"; }}
            >
              <div style={{ width:40, height:40, borderRadius:12, background:"var(--accent-light)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 }}>
                <Icon size={20} color="var(--accent)"/>
              </div>
              <div style={{ fontWeight:700, fontSize:14, color:"var(--navy)", marginBottom:4 }}>{label}</div>
              <div style={{ fontSize:12, color:"#94A3B8", lineHeight:1.5 }}>{desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ActiveRideBanner({ ride }) {
  if (!ride) return null;

  const STATUS_META = {
    requested: { label:"Searching for a driver", color:"#F59E0B", pulse:true  },
    accepted:  { label:"Driver on the way",      color:"#2563EB", pulse:false },
    started:   { label:"Ride in progress",       color:"#16A34A", pulse:false },
  };
  const meta = STATUS_META[ride.ride_status] || STATUS_META.requested;

  return (
    <div style={{
      background:"#fff",
      borderRadius:20,
      padding:"22px 24px",
      marginBottom:24,
      border:"2px solid",
      borderColor: meta.color + "40",
      boxShadow:`0 4px 20px ${meta.color}15`,
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>

        {/* Status + route */}
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
            <div style={{ position:"relative", width:14, height:14 }}>
              {meta.pulse && (
                <div style={{ position:"absolute", inset:0, borderRadius:"50%", background:meta.color, opacity:0.3, animation:"ping 1.5s infinite" }}/>
              )}
              <div style={{ width:14, height:14, borderRadius:"50%", background:meta.color, position:"relative" }}/>
            </div>
            <span style={{ fontSize:15, fontWeight:700, color:"var(--navy)" }}>{meta.label}</span>
            <span style={{ fontSize:12, fontFamily:"monospace", color:"#94A3B8" }}>· {ride.ride_number}</span>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <div style={{ background:"#F8FAFC", borderRadius:12, padding:"12px 14px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, color:"#94A3B8", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:6 }}>
                <MapPin size={11}/> Pickup
              </div>
              <div style={{ fontSize:13, color:"#374151", lineHeight:1.4, fontWeight:500 }}>{ride.pickup_address}</div>
            </div>
            <div style={{ background:"#F8FAFC", borderRadius:12, padding:"12px 14px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, color:"#94A3B8", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:6 }}>
                <Navigation size={11}/> Drop
              </div>
              <div style={{ fontSize:13, color:"#374151", lineHeight:1.4, fontWeight:500 }}>{ride.drop_address}</div>
            </div>
          </div>

          {ride.driver_name && (
            <div style={{ display:"flex", alignItems:"center", gap:12, marginTop:12 }}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:"var(--navy)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:13, flexShrink:0 }}>
                {ride.driver_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:"var(--navy)" }}>{ride.driver_name}</div>
                {ride.driver_phone && (
                  <div style={{ display:"flex", alignItems:"center", gap:5, color:"#64748B", fontSize:12 }}>
                    <Phone size={11}/> {ride.driver_phone}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* OTP + fare */}
        <div style={{ display:"flex", flexDirection:"column", gap:10, alignItems:"flex-end" }}>
          {ride.ride_status === "accepted" && ride.ride_otp && (
            <div style={{ background:"var(--navy)", borderRadius:14, padding:"16px 24px", textAlign:"center" }}>
              <div style={{ fontSize:11, color:"#94A3B8", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", marginBottom:8 }}>Your OTP</div>
              <div style={{ fontSize:36, fontWeight:800, color:"#fff", letterSpacing:"10px", fontFamily:"monospace" }}>
                {ride.ride_otp}
              </div>
            </div>
          )}

          <div style={{ fontSize:22, fontWeight:800, color:"var(--navy)" }}>
            ₹{ride.estimated_fare}
          </div>

          <Link href="/dashboard/my-rides" style={{ display:"flex", alignItems:"center", gap:6, background:"var(--accent-light)", color:"var(--accent)", padding:"9px 16px", borderRadius:10, textDecoration:"none", fontSize:13, fontWeight:700 }}>
            View Ride <ArrowRight size={14}/>
          </Link>
        </div>
      </div>
      <style>{`@keyframes ping { 75%,100% { transform:scale(2); opacity:0; } }`}</style>
    </div>
  );
}