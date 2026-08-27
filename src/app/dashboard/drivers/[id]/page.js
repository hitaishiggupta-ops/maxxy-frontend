"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getDriverDetails } from "@/services/adminService";
import { ArrowLeft, Mail, Phone, Car, Route, Wallet, Activity, CheckCircle2 } from "lucide-react";

export default function DriverDetailsPage() {
  const { id }    = useParams();
  const router    = useRouter();
  const [driver, setDriver] = useState(null);

  useEffect(() => {
    getDriverDetails(id).then(r => setDriver(r.data.data)).catch(console.log);
  }, [id]);

  if (!driver) return (
    <RoleProtected allowedRoles={["admin"]}><DashboardLayout>
      <div className="form-card">{[0,1,2,3].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>
    </DashboardLayout></RoleProtected>
  );

  const completionRate = driver.total_rides > 0
    ? ((driver.completed_rides / driver.total_rides) * 100).toFixed(1)
    : 0;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        {/* Back + header */}
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:28}}>
          <button onClick={()=>router.back()} style={{width:38,height:38,borderRadius:10,background:"#F1F5F9",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <ArrowLeft size={18} color="var(--navy)"/>
          </button>
          <div>
            <div className="page-title">{driver.name}</div>
            <div className="page-subtitle">Driver Profile &amp; Performance</div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:24,alignItems:"start"}}>

          {/* LEFT — profile card */}
          <div>
            <div style={{background:"var(--navy)",borderRadius:20,padding:"28px",marginBottom:16,position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",width:200,height:200,borderRadius:"50%",background:"rgba(206,106,108,0.08)",top:-60,right:-60}}/>
              <div style={{position:"relative",zIndex:1}}>
                <div style={{width:64,height:64,borderRadius:"50%",background:"rgba(255,255,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:800,color:"#fff",marginBottom:16}}>
                  {driver.name?.charAt(0)?.toUpperCase()}
                </div>
                <div style={{fontSize:20,fontWeight:800,color:"#fff",marginBottom:4}}>{driver.name}</div>
                <span className={`status-chip ${driver.verification_status==="approved"?"status-completed":driver.verification_status==="pending"?"status-requested":"status-cancelled"}`}>
                  <span className="status-dot"/> {driver.verification_status}
                </span>
              </div>
            </div>

            {/* Contact */}
            <div style={{background:"#fff",borderRadius:16,padding:"20px 22px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",marginBottom:16}}>
              <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:"var(--navy)"}}>Contact</h3>
              {[
                {icon:Mail,  label:"Email", value:driver.email},
                {icon:Phone, label:"Phone", value:driver.phone},
              ].map(({icon:Icon,label,value}) => (
                <div key={label} style={{display:"flex",gap:12,marginBottom:12,alignItems:"center"}}>
                  <div style={{width:36,height:36,borderRadius:10,background:"var(--accent-light)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <Icon size={15} color="var(--accent)"/>
                  </div>
                  <div>
                    <div style={{fontSize:11,color:"#94A3B8",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.5px"}}>{label}</div>
                    <div style={{fontSize:14,fontWeight:600,color:"var(--navy)"}}>{value||"—"}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Online status */}
            <div style={{background: driver.is_online?"#F0FDF4":"#F8FAFC",border:`1px solid ${driver.is_online?"#BBF7D0":"#E2E8F0"}`,borderRadius:14,padding:"14px 18px",display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:10,height:10,borderRadius:"50%",background:driver.is_online?"#22C55E":"#94A3B8"}}/>
              <span style={{fontSize:14,fontWeight:600,color:driver.is_online?"#15803D":"var(--text-muted)"}}>
                {driver.is_online?"Currently Online":"Currently Offline"}
              </span>
            </div>
          </div>

          {/* RIGHT */}
          <div style={{display:"flex",flexDirection:"column",gap:20}}>

            {/* Performance stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              {[
                {icon:Route,       label:"Total Rides",     value:driver.total_rides||0,     accent:"#4F86C6"},
                {icon:CheckCircle2,label:"Completed",       value:driver.completed_rides||0,  accent:"#3A8523"},
                {icon:Wallet,      label:"Total Earnings",  value:`₹${Number(driver.total_earnings||0).toLocaleString()}`, accent:"var(--accent)"},
                {icon:Activity,    label:"Completion Rate", value:`${completionRate}%`,        accent:"#8E7CC3"},
              ].map(({icon:Icon,label,value,accent}) => (
                <div key={label} style={{background:"#fff",borderRadius:16,padding:"20px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${accent}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <p style={{margin:"0 0 10px",fontSize:13,color:"var(--text-muted)",fontWeight:500}}>{label}</p>
                    <h2 style={{margin:0,fontSize:26,fontWeight:800,color:"var(--navy)"}}>{value}</h2>
                  </div>
                  <div style={{width:40,height:40,borderRadius:11,background:`${accent}15`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <Icon size={18} color={accent}/>
                  </div>
                </div>
              ))}
            </div>

            {/* Vehicle info */}
            <div style={{background:"#fff",borderRadius:20,padding:"24px 28px",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
                <div style={{width:40,height:40,borderRadius:12,background:"var(--accent-light)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <Car size={18} color="var(--accent)"/>
                </div>
                <h3 style={{margin:0,fontSize:16,fontWeight:700,color:"var(--navy)"}}>Vehicle Information</h3>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                {[
                  {label:"Vehicle Number",  value:driver.vehicle_number},
                  {label:"Model",           value:driver.vehicle_model},
                  {label:"Manufacturer",    value:driver.vehicle_company},
                  {label:"Color",           value:driver.vehicle_color},
                ].map(({label,value}) => (
                  <div key={label} style={{background:"#F8FAFC",borderRadius:12,padding:"14px"}}>
                    <div style={{fontSize:11,color:"#94A3B8",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:6}}>{label}</div>
                    <div style={{fontSize:15,fontWeight:700,color:"var(--navy)"}}>{value||"—"}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RoleProtected>
  );
}
