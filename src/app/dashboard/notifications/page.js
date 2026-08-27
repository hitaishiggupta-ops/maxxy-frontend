"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getNotifications, markNotificationRead } from "@/services/notificationService";
import { Bell, CheckCheck, Car, Wallet, Info, CreditCard, RefreshCw } from "lucide-react";

const TYPE_META = {
  payment: { icon: CreditCard, color: "#3A8523",   bg: "#E8F5E9" },
  ride:    { icon: Car,        color: "#2196F3",    bg: "#E3F2FD" },
  wallet:  { icon: Wallet,     color: "#8E7CC3",    bg: "#F3E5F5" },
  vehicle: { icon: Car,        color: "var(--accent)", bg: "var(--accent-light)" },
  system:  { icon: Info,       color: "#FF9800",    bg: "#FFF3E0" },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff/60000);
  if (m < 1)   return "just now";
  if (m < 60)  return `${m}m ago`;
  const h = Math.floor(m/60);
  if (h < 24)  return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await getNotifications();
      setNotifications(r.data.data || []);
    } catch(e){console.log(e);}
    finally{setLoading(false);}
  },[]);

  useEffect(()=>{load();},[load]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id===id ? {...n,is_read:true} : n));
    } catch(e){console.log(e);}
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n=>!n.is_read);
    await Promise.all(unread.map(n=>markNotificationRead(n.id).catch(()=>{})));
    setNotifications(prev=>prev.map(n=>({...n,is_read:true})));
  };

  const unreadCount = notifications.filter(n=>!n.is_read).length;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">Notifications</div>
            <div className="page-subtitle">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount>1?"s":""}` : "All caught up"}
            </div>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={load}
              style={{display:"flex",alignItems:"center",gap:8,padding:"10px 16px",background:"#fff",border:"1.5px solid #E2E8F0",borderRadius:10,fontSize:14,fontWeight:600,color:"var(--navy)",cursor:"pointer"}}>
              <RefreshCw size={15}/> Refresh
            </button>
            {unreadCount>0 && (
              <button onClick={handleMarkAllRead}
                style={{display:"flex",alignItems:"center",gap:8,padding:"10px 16px",background:"var(--navy)",border:"none",borderRadius:10,fontSize:14,fontWeight:600,color:"#fff",cursor:"pointer"}}>
                <CheckCheck size={15}/> Mark all read
              </button>
            )}
          </div>
        </div>

        {/* Stat chips */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
          {[
            {label:"Total",  value:notifications.length,            color:"#4F86C6"},
            {label:"Unread", value:unreadCount,                     color:"var(--accent)"},
            {label:"Read",   value:notifications.length-unreadCount, color:"#3A8523"},
          ].map(s=>(
            <div key={s.label} style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.color}`}}>
              <p style={{margin:"0 0 6px",fontSize:13,color:"var(--text-muted)",fontWeight:500}}>{s.label}</p>
              <h2 style={{margin:0,fontSize:26,fontWeight:800,color:"var(--navy)"}}>{s.value}</h2>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="form-card">{[0,1,2,3].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>
        ) : notifications.length===0 ? (
          <div style={{background:"#fff",borderRadius:20,padding:"80px 24px",textAlign:"center",border:"1px solid #F1F5F9"}}>
            <Bell size={40} color="#E2E8F0" style={{marginBottom:16}}/>
            <p style={{color:"var(--text-muted)",margin:0,fontSize:15}}>No notifications yet.</p>
          </div>
        ) : (
          <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>
            {notifications.map((n, i) => {
              const meta = TYPE_META[n.type] || TYPE_META.system;
              const Icon = meta.icon;
              return (
                <div key={n.id} onClick={()=>!n.is_read&&handleMarkRead(n.id)}
                  style={{
                    display:"flex",alignItems:"flex-start",gap:14,
                    padding:"18px 24px",
                    borderBottom: i<notifications.length-1 ? "1px solid #F8FAFC" : "none",
                    background: n.is_read ? "#fff" : "#FAFEFF",
                    cursor: n.is_read ? "default" : "pointer",
                    transition:"background 0.2s",
                  }}>
                  <div style={{width:42,height:42,borderRadius:12,background:meta.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <Icon size={18} color={meta.color}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                      <div style={{fontWeight: n.is_read?500:700,color:"var(--navy)",fontSize:14,lineHeight:1.4}}>{n.title}</div>
                      <div style={{fontSize:12,color:"var(--text-muted)",whiteSpace:"nowrap",flexShrink:0}}>{n.created_at?timeAgo(n.created_at):""}</div>
                    </div>
                    <div style={{fontSize:13,color:"var(--text-muted)",marginTop:4,lineHeight:1.5}}>{n.message}</div>
                  </div>
                  {!n.is_read && <div style={{width:8,height:8,borderRadius:"50%",background:"var(--accent)",flexShrink:0,marginTop:6}}/>}
                </div>
              );
            })}
          </div>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}
