"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getAllPayments } from "@/services/paymentService";
import { IndianRupee, Truck, Building2, Search, CreditCard } from "lucide-react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");

  const loadPayments = useCallback(async () => {
    try { setLoading(true); const r = await getAllPayments(); setPayments(r.data.data||[]); }
    catch(e){console.log(e);} finally{setLoading(false);}
  },[]);

  useEffect(()=>{loadPayments();},[loadPayments]);

  const totalRevenue    = payments.reduce((s,p)=>s+Number(p.final_payable_amount||0),0);
  const driverEarnings  = payments.reduce((s,p)=>s+Number(p.driver_earning||0),0);
  const commission      = payments.reduce((s,p)=>s+Number(p.company_commission||0),0);

  const filtered = payments.filter(p=>
    p.ride_number?.toLowerCase().includes(search.toLowerCase()) ||
    p.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.driver_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">Payments</div>
            <div className="page-subtitle">Track revenue, commissions and driver earnings</div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginBottom:28}}>
          <div style={{background:"var(--navy)",borderRadius:18,padding:"24px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",width:160,height:160,borderRadius:"50%",background:"rgba(206,106,108,0.1)",top:-40,right:-40}}/>
            <div style={{width:42,height:42,borderRadius:12,background:"rgba(206,106,108,0.2)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
              <IndianRupee size={20} color="var(--accent)"/>
            </div>
            <p style={{margin:"0 0 8px",color:"#94A3B8",fontSize:13,fontWeight:500}}>Total Revenue</p>
            <h2 style={{margin:0,fontSize:30,fontWeight:800,color:"#fff"}}>₹{totalRevenue.toLocaleString()}</h2>
          </div>
          {[
            {label:"Driver Earnings",    value:`₹${driverEarnings.toLocaleString()}`,  icon:Truck,      accent:"#3A8523"},
            {label:"Company Commission", value:`₹${commission.toLocaleString()}`,       icon:Building2,  accent:"#8E7CC3"},
          ].map(s=>(
            <div key={s.label} style={{background:"#fff",borderRadius:18,padding:"24px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.accent}`}}>
              <div style={{width:42,height:42,borderRadius:12,background:`${s.accent}15`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
                <s.icon size={20} color={s.accent}/>
              </div>
              <p style={{margin:"0 0 8px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{s.label}</p>
              <h2 style={{margin:0,fontSize:30,fontWeight:800,color:"var(--navy)"}}>{s.value}</h2>
            </div>
          ))}
        </div>

        {loading ? <div className="form-card">{[0,1,2].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div> : (
          <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>
            <div style={{padding:"20px 24px",borderBottom:"1px solid #F1F5F9",display:"flex",alignItems:"center",gap:10}}>
              <Search size={16} color="#94A3B8"/>
              <input placeholder="Search by ride no., customer or driver…" value={search} onChange={e=>setSearch(e.target.value)}
                style={{border:"none",outline:"none",fontSize:14,flex:1,fontFamily:"inherit",color:"#0F172A"}}/>
            </div>
            {filtered.length===0 ? <div style={{textAlign:"center",padding:"60px 20px",color:"var(--text-muted)"}}><p>No payments found.</p></div> : (
              <table className="theme-table">
                <thead><tr><th>#</th><th>Ride</th><th>Customer</th><th>Driver</th><th>Amount</th><th>Driver Earning</th><th>Commission</th><th>Status</th></tr></thead>
                <tbody>
                  {filtered.map(p=>(
                    <tr key={p.id}>
                      <td style={{color:"var(--text-muted)",fontSize:13}}>{p.id}</td>
                      <td><span style={{fontFamily:"monospace",fontSize:12,color:"var(--text-muted)"}}>{p.ride_number}</span></td>
                      <td style={{fontWeight:500}}>{p.customer_name}</td>
                      <td style={{color:"var(--text-muted)"}}>{p.driver_name}</td>
                      <td><strong style={{color:"var(--navy)"}}>₹{Number(p.final_payable_amount).toLocaleString()}</strong></td>
                      <td style={{color:"#3A8523",fontWeight:600}}>₹{Number(p.driver_earning).toLocaleString()}</td>
                      <td style={{color:"#8E7CC3",fontWeight:600}}>₹{Number(p.company_commission).toLocaleString()}</td>
                      <td>
                        <span className={`status-chip ${p.payment_status==="paid"?"status-completed":"status-requested"}`}>
                          <span className="status-dot"/> {p.payment_status}
                        </span>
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
