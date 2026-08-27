"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getAllUsers, blockUser, activateUser } from "@/services/adminService";
import { Users, UserCheck, UserX, Search, CheckCircle, XCircle } from "lucide-react";

export default function UsersPage() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [toast,   setToast]   = useState(null);

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const fetchUsers = useCallback(async () => {
    try { setLoading(true); const r = await getAllUsers(); setUsers(r.data.data || []); }
    catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleBlock = async (id) => {
    try { await blockUser(id); showToast("success", "User blocked"); fetchUsers(); }
    catch (e) { showToast("error", "Failed to block user"); }
  };
  const handleActivate = async (id) => {
    try { await activateUser(id); showToast("success", "User activated"); fetchUsers(); }
    catch (e) { showToast("error", "Failed to activate user"); }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  const total   = users.length;
  const active  = users.filter(u => u.status === "active").length;
  const blocked = users.filter(u => u.status === "blocked").length;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>
        {toast && <Toast toast={toast} />}

        <div className="page-header">
          <div>
            <div className="page-title">Customers</div>
            <div className="page-subtitle">Manage all registered customers</div>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:28 }}>
          <StatCard label="Total Customers"  value={total}   accent="#4F86C6" icon={Users} />
          <StatCard label="Active Users"     value={active}  accent="#3A8523" icon={UserCheck} />
          <StatCard label="Blocked Users"    value={blocked} accent="#F44336" icon={UserX} />
        </div>

        {loading ? <Skeleton /> : (
          <div style={{ background:"#fff", borderRadius:20, border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)", overflow:"hidden" }}>
            <div style={{ padding:"20px 24px", borderBottom:"1px solid #F1F5F9", display:"flex", alignItems:"center", gap:10 }}>
              <Search size={16} color="#94A3B8" />
              <input placeholder="Search by name, email or phone…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ border:"none", outline:"none", fontSize:14, color:"#0F172A", flex:1, fontFamily:"inherit" }} />
            </div>
            {filtered.length === 0 ? <EmptyState msg="No customers found." /> : (
              <table className="theme-table">
                <thead><tr><th>#</th><th style={{textAlign:"left",paddingLeft:16}}>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id}>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{u.id}</td>
                      <td style={{textAlign:"left",paddingLeft:16}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:34,height:34,borderRadius:"50%",background:"var(--accent-light)",color:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14,flexShrink:0}}>
                            {u.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <span style={{fontWeight:600,color:"var(--navy)"}}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{u.email}</td>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{u.phone}</td>
                      <td>
                        <span className={`status-chip ${u.status==="active"?"status-completed":"status-cancelled"}`}>
                          <span className="status-dot"/> {u.status}
                        </span>
                      </td>
                      <td>
                        {u.status==="active"
                          ? <button className="danger-btn" onClick={()=>handleBlock(u.id)}>Block</button>
                          : <button className="primary-btn" onClick={()=>handleActivate(u.id)}>Activate</button>
                        }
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

function StatCard({label,value,accent,icon:Icon}) {
  return (
    <div style={{background:"#fff",borderRadius:18,padding:"22px 24px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${accent}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <p style={{margin:"0 0 10px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{label}</p>
        <h2 style={{margin:0,fontSize:30,fontWeight:800,color:"var(--navy)"}}>{value}</h2>
      </div>
      <div style={{width:42,height:42,borderRadius:12,background:`${accent}15`,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <Icon size={20} color={accent}/>
      </div>
    </div>
  );
}
function Toast({toast}) {
  return <div style={{position:"fixed",top:24,right:24,zIndex:999,background:toast.type==="success"?"#F0FDF4":"#FFF1EE",border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`,color:toast.type==="success"?"#15803D":"#DC2626",padding:"14px 20px",borderRadius:12,fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:10,boxShadow:"0 8px 24px rgba(0,0,0,0.1)"}}>
    {toast.type==="success"?<CheckCircle size={16}/>:<XCircle size={16}/>} {toast.msg}
  </div>;
}
function Skeleton() { return <div className="form-card">{[0,1,2,3].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>; }
function EmptyState({msg}) { return <div style={{textAlign:"center",padding:"60px 20px",color:"var(--text-muted)"}}><p>{msg}</p></div>; }
