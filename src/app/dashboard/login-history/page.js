"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import { getLoginHistory } from "@/services/userService";
import { Monitor, Smartphone, Globe, Clock, Shield, MapPin } from "lucide-react";

// Parse user agent into something human-readable
const parseAgent = (ua = "") => {
  if (!ua) return { browser: "Unknown", device: "Unknown", icon: Globe };

  let browser = "Unknown Browser";
  if      (ua.includes("Chrome") && !ua.includes("Edg"))  browser = "Chrome";
  else if (ua.includes("Firefox"))                         browser = "Firefox";
  else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
  else if (ua.includes("Edg"))                             browser = "Edge";
  else if (ua.includes("OPR") || ua.includes("Opera"))    browser = "Opera";

  let device = "Desktop";
  let DevIcon = Monitor;
  if (ua.includes("Android") || ua.includes("iPhone") || ua.includes("Mobile")) {
    device = ua.includes("Android") ? "Android" : "iPhone";
    DevIcon = Smartphone;
  }

  let os = "";
  if      (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac"))     os = "macOS";
  else if (ua.includes("Linux"))   os = "Linux";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iOS"))     os = "iOS";

  return { browser, device, os, icon: DevIcon };
};

// Time formatter
const fmtTime  = (d) => new Date(d).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
const fmtDate  = (d) => new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
const timeAgo  = (d) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)   return "Just now";
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

export default function LoginHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getLoginHistory();
        setHistory(res.data.data || []);
      } catch (e) { console.log(e); }
      finally { setLoading(false); }
    };
    fetchHistory();
  }, []);

  const lastLogin   = history[0]  ? new Date(history[0].login_time)  : null;
  const uniqueIPs   = new Set(history.map(h => h.ip_address)).size;
  const uniqueDevices = new Set(history.map(h => parseAgent(h.user_agent).browser)).size;

  return (
    <ProtectedRoute>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">Login History</div>
            <div className="page-subtitle">Monitor all login activities on your account</div>
          </div>
          {/* Security badge */}
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"#F0FDF4", border:"1px solid #BBF7D0", color:"#15803D", padding:"10px 16px", borderRadius:12, fontSize:13, fontWeight:600 }}>
            <Shield size={15}/> Account Secure
          </div>
        </div>

        {loading ? (
          <div className="form-card">
            {[0,1,2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom:12 }}/>)}
          </div>
        ) : (
          <>
            {/*  STAT CARDS  */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:28 }}>

              <div style={{ background:"#fff", borderRadius:18, padding:"22px 24px", border:"1px solid #F1F5F9", boxShadow:"0 4px 16px rgba(16,24,40,0.04)", borderTop:"3px solid #4F86C6" }}>
                <p style={{ margin:"0 0 10px", color:"var(--text-muted)", fontSize:13, fontWeight:500 }}>Total Logins</p>
                <h2 style={{ margin:0, fontSize:32, fontWeight:800, color:"var(--navy)" }}>{history.length}</h2>
              </div>

              <div style={{ background:"#fff", borderRadius:18, padding:"22px 24px", border:"1px solid #F1F5F9", boxShadow:"0 4px 16px rgba(16,24,40,0.04)", borderTop:"3px solid var(--accent)" }}>
                <p style={{ margin:"0 0 10px", color:"var(--text-muted)", fontSize:13, fontWeight:500 }}>Unique IP Addresses</p>
                <h2 style={{ margin:0, fontSize:32, fontWeight:800, color:"var(--navy)" }}>{uniqueIPs}</h2>
              </div>

              <div style={{ background:"#fff", borderRadius:18, padding:"22px 24px", border:"1px solid #F1F5F9", boxShadow:"0 4px 16px rgba(16,24,40,0.04)", borderTop:"3px solid #3A8523" }}>
                <p style={{ margin:"0 0 10px", color:"var(--text-muted)", fontSize:13, fontWeight:500 }}>Last Login</p>
                <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"var(--navy)", lineHeight:1.3 }}>
                  {lastLogin ? fmtDate(lastLogin) : "—"}
                </h2>
                {lastLogin && <p style={{ margin:"4px 0 0", fontSize:12, color:"var(--text-muted)" }}>{timeAgo(lastLogin)}</p>}
              </div>

            </div>

            {/*  HISTORY LIST  */}
            <div style={{ background:"#fff", borderRadius:20, border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)", overflow:"hidden" }}>

              {/* Header */}
              <div style={{ padding:"22px 28px", borderBottom:"1px solid #F8FAFC" }}>
                <h3 style={{ margin:"0 0 4px", fontSize:17, fontWeight:700, color:"var(--navy)" }}>Activity Log</h3>
                <p style={{ margin:0, fontSize:13, color:"var(--text-muted)" }}>{history.length} login records — most recent first</p>
              </div>

              {history.length === 0 ? (
                <div className="empty-state">
                  <Shield size={36} color="#E2E8F0" style={{ marginBottom:12 }}/>
                  <p style={{ margin:0, color:"#94A3B8" }}>No login history found.</p>
                </div>
              ) : (
                <div>
                  {history.map((item, i) => {
                    const { browser, device, os, icon: DevIcon } = parseAgent(item.user_agent);
                    const isFirst = i === 0;

                    return (
                      <div
                        key={item.id}
                        style={{
                          display:"flex", alignItems:"center", gap:16,
                          padding:"18px 28px",
                          borderBottom: i < history.length-1 ? "1px solid #F8FAFC" : "none",
                          background: isFirst ? "#FAFFFE" : "#fff",
                        }}
                      >
                        {/* Device icon */}
                        <div style={{
                          width:44, height:44, borderRadius:14, flexShrink:0,
                          background: isFirst ? "#F0FDF4" : "#F8FAFC",
                          display:"flex", alignItems:"center", justifyContent:"center",
                        }}>
                          <DevIcon size={20} color={isFirst ? "#3A8523" : "#94A3B8"}/>
                        </div>

                        {/* Browser + OS */}
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                            <span style={{ fontSize:15, fontWeight:700, color:"var(--navy)" }}>{browser}</span>
                            {os && <span style={{ fontSize:12, color:"#94A3B8" }}>on {os}</span>}
                            {isFirst && (
                              <span style={{ background:"#F0FDF4", color:"#3A8523", border:"1px solid #BBF7D0", borderRadius:999, padding:"2px 8px", fontSize:11, fontWeight:700 }}>
                                Latest
                              </span>
                            )}
                          </div>
                          <div style={{ display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
                            <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, color:"#64748B" }}>
                              <MapPin size={11}/> {item.ip_address || "—"}
                            </span>
                            <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, color:"#64748B" }}>
                              <Monitor size={11}/> {device}
                            </span>
                          </div>
                        </div>

                        {/* Timestamp */}
                        <div style={{ textAlign:"right", flexShrink:0 }}>
                          <div style={{ fontSize:14, fontWeight:600, color:"var(--navy)" }}>
                            {fmtDate(item.login_time)}
                          </div>
                          <div style={{ fontSize:12, color:"#94A3B8", marginTop:3, display:"flex", alignItems:"center", gap:4, justifyContent:"flex-end" }}>
                            <Clock size={11}/> {fmtTime(item.login_time)} · {timeAgo(item.login_time)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

      </DashboardLayout>
    </ProtectedRoute>
  );
}