"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getVehicles, approveVehicle, rejectVehicle } from "@/services/vehicleService";
import { Car, Search, CheckCircle, XCircle, Clock } from "lucide-react";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [toast,    setToast]    = useState(null);

  const showToast = (type, msg) => { setToast({type,msg}); setTimeout(()=>setToast(null),3000); };

  const loadVehicles = useCallback(async () => {
    try { setLoading(true); const r = await getVehicles(); setVehicles(r.data.data||[]); }
    catch(e){console.log(e);} finally{setLoading(false);}
  },[]);

  useEffect(()=>{loadVehicles();},[loadVehicles]);

  const handleApprove = async (id) => {
    try { await approveVehicle(id); showToast("success","Vehicle approved"); loadVehicles(); }
    catch(e){ showToast("error","Failed to approve"); }
  };
  const handleReject = async (id) => {
    try { await rejectVehicle(id); showToast("success","Vehicle rejected"); loadVehicles(); }
    catch(e){ showToast("error","Failed to reject"); }
  };

  const filtered = vehicles.filter(v =>
    v.vehicle_number?.toLowerCase().includes(search.toLowerCase()) ||
    v.driver_name?.toLowerCase().includes(search.toLowerCase()) ||
    v.vehicle_model?.toLowerCase().includes(search.toLowerCase())
  );

  const pending  = vehicles.filter(v=>!v.approval_status||v.approval_status==="pending").length;
  const approved = vehicles.filter(v=>v.approval_status==="approved").length;
  const rejected = vehicles.filter(v=>v.approval_status==="rejected").length;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>
        {toast && <div style={{position:"fixed",top:24,right:24,zIndex:999,background:toast.type==="success"?"#F0FDF4":"#FFF1EE",border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`,color:toast.type==="success"?"#15803D":"#DC2626",padding:"14px 20px",borderRadius:12,fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:10,boxShadow:"0 8px 24px rgba(0,0,0,0.1)"}}>{toast.type==="success"?<CheckCircle size={16}/>:<XCircle size={16}/>} {toast.msg}</div>}

        <div className="page-header">
          <div>
            <div className="page-title">Vehicles</div>
            <div className="page-subtitle">Manage and verify all registered vehicles</div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20,marginBottom:28}}>
          {[
            {label:"Total",    value:vehicles.length, color:"#4F86C6"},
            {label:"Approved", value:approved,         color:"#3A8523"},
            {label:"Pending",  value:pending,          color:"#FF9800"},
            {label:"Rejected", value:rejected,         color:"#F44336"},
          ].map(s=>(
            <div key={s.label} style={{background:"#fff",borderRadius:16,padding:"20px 22px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.color}`}}>
              <p style={{margin:"0 0 8px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{s.label}</p>
              <h2 style={{margin:0,fontSize:28,fontWeight:800,color:"var(--navy)"}}>{s.value}</h2>
            </div>
          ))}
        </div>

        {loading ? <div className="form-card">{[0,1,2,3].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div> : (
          <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>
            <div style={{padding:"20px 24px",borderBottom:"1px solid #F1F5F9",display:"flex",alignItems:"center",gap:10}}>
              <Search size={16} color="#94A3B8"/>
              <input placeholder="Search by vehicle no., model or driver…" value={search} onChange={e=>setSearch(e.target.value)}
                style={{border:"none",outline:"none",fontSize:14,color:"#0F172A",flex:1,fontFamily:"inherit"}}/>
            </div>
            {filtered.length===0 ? <div style={{textAlign:"center",padding:"60px 20px",color:"var(--text-muted)"}}><p>No vehicles found.</p></div> : (
              <table className="theme-table">
                <thead><tr>
                  <th style={{textAlign:"left",paddingLeft:16}}>Vehicle</th>
                  <th>Driver</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.map(v=>(
                    <tr key={v.id}>
                      <td style={{textAlign:"left",paddingLeft:16}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:36,height:36,borderRadius:10,background:"var(--accent-light)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                            <Car size={16} color="var(--accent)"/>
                          </div>
                          <div>
                            <div style={{fontWeight:700,color:"var(--navy)",fontFamily:"monospace",fontSize:13}}>{v.vehicle_number}</div>
                            <div style={{fontSize:12,color:"var(--text-muted)"}}>{v.vehicle_model} · {v.vehicle_color}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{fontWeight:600,color:"var(--navy)",fontSize:14}}>{v.driver_name}</div>
                        <div style={{fontSize:12,color:"var(--text-muted)"}}>{v.driver_phone}</div>
                      </td>
                      <td><span style={{background:"#F1F5F9",color:"var(--navy)",padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:600}}>{v.category_name}</span></td>
                      <td>
                        <span className={`status-chip ${v.status==="active"?"status-completed":"status-cancelled"}`}>
                          <span className="status-dot"/> {v.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-chip ${v.approval_status==="approved"?"status-completed":v.approval_status==="rejected"?"status-cancelled":"status-requested"}`}>
                          <span className="status-dot"/> {v.approval_status||"pending"}
                        </span>
                      </td>
                      <td>
                        <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                          {v.approval_status!=="approved" && <button className="primary-btn" onClick={()=>handleApprove(v.id)}>Approve</button>}
                          {v.approval_status!=="rejected" && <button className="danger-btn"  onClick={()=>handleReject(v.id)}>Reject</button>}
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
