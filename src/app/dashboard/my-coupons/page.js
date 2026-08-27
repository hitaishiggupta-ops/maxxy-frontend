"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getAvailableCoupons } from "@/services/couponService";
import { Ticket, Copy, CheckCircle, Tag, Percent, IndianRupee } from "lucide-react";

export default function MyCouponsPage() {
  const [coupons,  setCoupons]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [copied,   setCopied]   = useState(null);

  const loadCoupons = useCallback(async()=>{
    try{ setLoading(true); const r=await getAvailableCoupons(); setCoupons(r.data.data||[]); }
    catch(e){console.log(e);} finally{setLoading(false);}
  },[]);

  useEffect(()=>{loadCoupons();},[loadCoupons]);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(()=>setCopied(null),2000);
  };

  return (
    <RoleProtected allowedRoles={["customer"]}>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">My Coupons</div>
            <div className="page-subtitle">Apply these at checkout to save on your next ride</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,background:"var(--accent-light)",border:"1px solid rgba(206,106,108,0.3)",borderRadius:12,padding:"10px 16px"}}>
            <Ticket size={18} color="var(--accent)"/>
            <span style={{color:"var(--accent)",fontWeight:700,fontSize:14}}>{coupons.length} available</span>
          </div>
        </div>

        {loading ? (
          <div className="form-card">{[0,1,2].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>
        ) : coupons.length===0 ? (
          <div style={{background:"#fff",borderRadius:20,padding:"80px 24px",textAlign:"center",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)"}}>
            <Tag size={40} color="#E2E8F0" style={{marginBottom:16}}/>
            <h3 style={{color:"var(--navy)",margin:"0 0 8px"}}>No Coupons Available</h3>
            <p style={{color:"var(--text-muted)",margin:0}}>Check back soon for new promotional offers.</p>
          </div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:20}}>
            {coupons.map(c=>{
              const isPercent  = c.discount_type==="percentage";
              const isCopied   = copied===c.coupon_code;
              const daysLeft   = Math.ceil((new Date(c.expiry_date)-new Date())/(1000*60*60*24));
              const expiringSoon = daysLeft<=7 && daysLeft>0;

              return (
                <div key={c.id} style={{background:"#fff",borderRadius:20,overflow:"hidden",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.06)"}}>

                  {/* Colored top band */}
                  <div style={{background:"var(--navy)",padding:"20px 22px",position:"relative",overflow:"hidden"}}>
                    <div style={{position:"absolute",width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,0.05)",top:-40,right:-40}}/>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",position:"relative",zIndex:1}}>
                      <div>
                        <div style={{fontFamily:"monospace",fontSize:22,fontWeight:800,color:"#fff",letterSpacing:"2px",marginBottom:4}}>{c.coupon_code}</div>
                        <div style={{fontSize:14,color:"#94A3B8",fontWeight:500}}>{c.title}</div>
                      </div>
                      <div style={{width:48,height:48,borderRadius:14,background:"rgba(206,106,108,0.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {isPercent?<Percent size={22} color="var(--accent)"/>:<IndianRupee size={22} color="var(--accent)"/>}
                      </div>
                    </div>
                    {/* Dotted divider */}
                    <div style={{borderBottom:"2px dashed rgba(255,255,255,0.12)",margin:"16px -22px 0",position:"relative",zIndex:1}}/>
                  </div>

                  {/* Body */}
                  <div style={{padding:"18px 22px"}}>
                    {c.description && <p style={{fontSize:14,color:"var(--text-muted)",margin:"0 0 14px",lineHeight:1.6}}>{c.description}</p>}

                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                      {[
                        {label:"Discount",    value:isPercent?`${c.discount_value}%`:`₹${c.discount_value}`},
                        {label:"Min. Ride",   value:`₹${c.minimum_amount||0}`},
                        {label:"Max Savings", value:`₹${c.maximum_discount||"—"}`},
                        {label:"Expiry",      value:new Date(c.expiry_date).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})},
                      ].map(({label,value})=>(
                        <div key={label} style={{background:"#F8FAFC",borderRadius:10,padding:"10px 12px"}}>
                          <div style={{fontSize:11,color:"#94A3B8",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:4}}>{label}</div>
                          <div style={{fontSize:14,fontWeight:700,color:"var(--navy)"}}>{value}</div>
                        </div>
                      ))}
                    </div>

                    {expiringSoon && (
                      <div style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:10,padding:"8px 12px",fontSize:13,color:"#D97706",fontWeight:600,marginBottom:14}}>
                        ⚡ Expires in {daysLeft} day{daysLeft!==1?"s":""}!
                      </div>
                    )}

                    <button onClick={()=>copyCode(c.coupon_code)}
                      style={{
                        width:"100%",padding:"13px",
                        background: isCopied?"#F0FDF4":"var(--accent)",
                        color: isCopied?"#15803D":"#fff",
                        border: isCopied?"1.5px solid #BBF7D0":"none",
                        borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",
                        display:"flex",alignItems:"center",justifyContent:"center",gap:8,
                        transition:"all 0.2s",
                      }}>
                      {isCopied ? <><CheckCircle size={16}/> Copied!</> : <><Copy size={16}/> Copy Code</>}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}
