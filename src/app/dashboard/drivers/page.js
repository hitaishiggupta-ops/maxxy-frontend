"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getAllDrivers, approveDriver, rejectDriver } from "@/services/adminService";
import { Truck, UserCheck, Clock, XCircle, CheckCircle, Search, ArrowRight, X } from "lucide-react";

export default function DriversPage() {
  const router = useRouter();
  const [drivers,  setDrivers]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [toast,    setToast]    = useState(null);
  // Inline reject modal
  const [rejectId,     setRejectId]     = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const fetchDrivers = useCallback(async () => {
    try { setLoading(true); const r = await getAllDrivers(); setDrivers(r.data.data || []); }
    catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchDrivers(); }, [fetchDrivers]);

  const handleApprove = async (id) => {
    try { await approveDriver(id); showToast("success", "Driver approved"); fetchDrivers(); }
    catch (e) { showToast("error", "Failed to approve"); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { showToast("error", "Please enter a rejection reason"); return; }
    try {
      await rejectDriver(rejectId, rejectReason);
      showToast("success", "Driver rejected");
      setRejectId(null); setRejectReason("");
      fetchDrivers();
    } catch (e) { showToast("error", "Failed to reject"); }
  };

  const filtered = drivers.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.email?.toLowerCase().includes(search.toLowerCase()) ||
    d.phone?.includes(search)
  );

  const approved = drivers.filter(d => d.verification_status==="approved").length;
  const pending  = drivers.filter(d => d.verification_status==="pending").length;
  const rejected = drivers.filter(d => d.verification_status==="rejected").length;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>
        {toast && <Toast toast={toast} />}

        {/* Reject modal */}
        {rejectId && (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{background:"#fff",borderRadius:20,padding:"32px",width:440,boxShadow:"0 20px 60px rgba(0,0,0,0.2)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
                <h3 style={{margin:0,fontSize:18,fontWeight:700,color:"var(--navy)"}}>Reject Driver</h3>
                <button onClick={()=>{setRejectId(null);setRejectReason("");}} style={{background:"none",border:"none",cursor:"pointer",color:"#94A3B8"}}><X size={20}/></button>
              </div>
              <p style={{color:"var(--text-muted)",fontSize:14,marginBottom:16}}>Please provide a reason for rejecting this driver application.</p>
              <textarea value={rejectReason} onChange={e=>setRejectReason(e.target.value)} placeholder="Rejection reason…" rows={4}
                style={{width:"100%",padding:"12px",border:"1.5px solid #E2E8F0",borderRadius:12,fontSize:14,outline:"none",resize:"none",fontFamily:"inherit",boxSizing:"border-box",marginBottom:16}}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <button onClick={()=>{setRejectId(null);setRejectReason("");}}
                  style={{padding:"13px",background:"#F1F5F9",border:"none",borderRadius:10,fontSize:14,fontWeight:600,color:"var(--navy)",cursor:"pointer"}}>Cancel</button>
                <button onClick={handleReject}
                  style={{padding:"13px",background:"#F44336",border:"none",borderRadius:10,fontSize:14,fontWeight:700,color:"#fff",cursor:"pointer"}}>Reject Driver</button>
              </div>
            </div>
          </div>
        )}

        <div className="page-header">
          <div>
            <div className="page-title">Drivers</div>
            <div className="page-subtitle">Manage driver approvals and monitor status</div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20,marginBottom:28}}>
          <MiniStatCard label="Total"    value={drivers.length} color="#4F86C6" />
          <MiniStatCard label="Approved" value={approved}       color="#3A8523" />
          <MiniStatCard label="Pending"  value={pending}        color="#FF9800" />
          <MiniStatCard label="Rejected" value={rejected}       color="#F44336" />
        </div>

        {loading ? <Skeleton/> : (
          <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>
            <div style={{padding:"20px 24px",borderBottom:"1px solid #F1F5F9",display:"flex",alignItems:"center",gap:10}}>
              <Search size={16} color="#94A3B8"/>
              <input placeholder="Search drivers…" value={search} onChange={e=>setSearch(e.target.value)}
                style={{border:"none",outline:"none",fontSize:14,color:"#0F172A",flex:1,fontFamily:"inherit"}}/>
            </div>
            {filtered.length===0 ? <EmptyState msg="No drivers found."/> : (
              <table className="theme-table">
                <thead><tr><th style={{textAlign:"left",paddingLeft:16}}>Driver</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(d => (
                    <tr key={d.id}>
                      <td style={{textAlign:"left",paddingLeft:16}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:34,height:34,borderRadius:"50%",background:"var(--navy)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14,flexShrink:0}}>
                            {d.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <span style={{fontWeight:600,color:"var(--navy)"}}>{d.name}</span>
                        </div>
                      </td>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{d.email}</td>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{d.phone}</td>
                      <td>
                        <span className={`status-chip ${d.verification_status==="approved"?"status-completed":d.verification_status==="pending"?"status-requested":"status-cancelled"}`}>
                          <span className="status-dot"/> {d.verification_status}
                        </span>
                      </td>
                      <td>
                        <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
                          {d.verification_status==="pending" && <>
                            <button className="primary-btn" onClick={()=>handleApprove(d.id)}>Approve</button>
                            <button className="danger-btn"  onClick={()=>{setRejectId(d.id);setRejectReason("");}}>Reject</button>
                          </>}
                          <button onClick={()=>router.push(`/dashboard/drivers/${d.id}`)}
                            style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:"#F1F5F9",border:"none",borderRadius:8,fontSize:13,fontWeight:600,color:"var(--navy)",cursor:"pointer"}}>
                            View Details <ArrowRight size={13}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}

function MiniStatCard({label,value,color}) {
  return (
    <div style={{background:"#fff",borderRadius:16,padding:"20px 22px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${color}`}}>
      <p style={{margin:"0 0 8px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{label}</p>
      <h2 style={{margin:0,fontSize:28,fontWeight:800,color:"var(--navy)"}}>{value}</h2>
    </div>
  );
}
function Toast({toast}) { return <div style={{position:"fixed",top:24,right:24,zIndex:999,background:toast.type==="success"?"#F0FDF4":"#FFF1EE",border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`,color:toast.type==="success"?"#15803D":"#DC2626",padding:"14px 20px",borderRadius:12,fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:10,boxShadow:"0 8px 24px rgba(0,0,0,0.1)"}}>{toast.type==="success"?<CheckCircle size={16}/>:<XCircle size={16}/>} {toast.msg}</div>; }
function Skeleton() { return <div className="form-card">{[0,1,2,3].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>; }
function EmptyState({msg}) { return <div style={{textAlign:"center",padding:"60px 20px",color:"var(--text-muted)"}}><p>{msg}</p></div>; }
