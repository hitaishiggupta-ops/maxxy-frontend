"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getCoupons, createCoupon } from "@/services/couponService";
import { Ticket, PlusCircle, Percent, CalendarDays, BadgePercent, CheckCircle, XCircle, Tag } from "lucide-react";

const EMPTY_FORM = { coupon_code:"", title:"", description:"", discount_type:"percentage", discount_value:"", minimum_amount:"", maximum_discount:"", usage_limit:"", per_user_limit:"", start_date:"", expiry_date:"" };

const inp = (focused, name) => ({
  width:"100%", padding:"12px 14px", border:`1.5px solid ${focused===name?"var(--navy)":"#E2E8F0"}`,
  borderRadius:10, fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"inherit", color:"#0F172A",
});

export default function CouponsPage() {
  const [coupons,  setCoupons]  = useState([]);
  const [form,     setForm]     = useState(EMPTY_FORM);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [focused,  setFocused]  = useState(null);
  const [toast,    setToast]    = useState(null);
  const [showForm, setShowForm] = useState(false);

  const showToast = (type, msg) => { setToast({type,msg}); setTimeout(()=>setToast(null),3000); };

  const loadCoupons = useCallback(async()=>{
    try{ setLoading(true); const r=await getCoupons(); setCoupons(r.data.data||[]); }
    catch(e){console.log(e);} finally{setLoading(false);}
  },[]);

  useEffect(()=>{loadCoupons();},[loadCoupons]);

  const handleChange = e => setForm({...form,[e.target.name]:e.target.value});

  const handleSubmit = async e => {
    e.preventDefault();
    try{
      setSaving(true);
      await createCoupon(form);
      showToast("success","Coupon created successfully");
      setForm(EMPTY_FORM); setShowForm(false);
      loadCoupons();
    }catch(err){ showToast("error",err.response?.data?.message||"Failed to create coupon"); }
    finally{ setSaving(false); }
  };

  const totalCoupons  = coupons.length;
  const activeCoupons = coupons.filter(c=>c.status==="active").length;
  const expiredCoupons= coupons.filter(c=>new Date(c.expiry_date)<new Date()).length;

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>
        {toast && <div style={{position:"fixed",top:24,right:24,zIndex:999,background:toast.type==="success"?"#F0FDF4":"#FFF1EE",border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`,color:toast.type==="success"?"#15803D":"#DC2626",padding:"14px 20px",borderRadius:12,fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:10,boxShadow:"0 8px 24px rgba(0,0,0,0.1)"}}>{toast.type==="success"?<CheckCircle size={16}/>:<XCircle size={16}/>} {toast.msg}</div>}

        <div className="page-header">
          <div>
            <div className="page-title">Coupons</div>
            <div className="page-subtitle">Create and manage promotional coupons</div>
          </div>
          <button onClick={()=>setShowForm(!showForm)}
            style={{display:"flex",alignItems:"center",gap:8,padding:"12px 20px",background:"var(--accent)",color:"#fff",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",boxShadow:"0 4px 14px rgba(206,106,108,0.35)"}}>
            <PlusCircle size={17}/> New Coupon
          </button>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginBottom:24}}>
          {[
            {label:"Total Coupons",  value:totalCoupons,   icon:Ticket,      color:"#4F86C6"},
            {label:"Active",         value:activeCoupons,  icon:BadgePercent,color:"#3A8523"},
            {label:"Expired",        value:expiredCoupons, icon:CalendarDays,color:"#F44336"},
          ].map(s=>(
            <div key={s.label} style={{background:"#fff",borderRadius:18,padding:"22px 24px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.color}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div>
                <p style={{margin:"0 0 10px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{s.label}</p>
                <h2 style={{margin:0,fontSize:30,fontWeight:800,color:"var(--navy)"}}>{s.value}</h2>
              </div>
              <div style={{width:42,height:42,borderRadius:12,background:`${s.color}15`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <s.icon size={20} color={s.color}/>
              </div>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showForm && (
          <div style={{background:"#fff",borderRadius:20,padding:"28px 32px",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",marginBottom:24}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
              <PlusCircle size={20} color="var(--accent)"/>
              <h3 style={{margin:0,fontSize:17,fontWeight:700,color:"var(--navy)"}}>Create New Coupon</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
                {[
                  {name:"coupon_code",  placeholder:"RIDE20",       label:"Coupon Code *"},
                  {name:"title",        placeholder:"Coupon Title",  label:"Title *"},
                ].map(f=>(
                  <div key={f.name}>
                    <label style={{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6}}>{f.label}</label>
                    <input name={f.name} placeholder={f.placeholder} value={form[f.name]} onChange={handleChange}
                      onFocus={()=>setFocused(f.name)} onBlur={()=>setFocused(null)} required style={inp(focused,f.name)}/>
                  </div>
                ))}
                <div style={{gridColumn:"1/-1"}}>
                  <label style={{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6}}>Description</label>
                  <input name="description" placeholder="Brief description of the offer" value={form.description} onChange={handleChange}
                    onFocus={()=>setFocused("description")} onBlur={()=>setFocused(null)} style={inp(focused,"description")}/>
                </div>
                {[
                  {name:"discount_type",   label:"Discount Type",    type:"select"},
                  {name:"discount_value",  label:"Discount Value *", type:"number", placeholder:"20"},
                  {name:"minimum_amount",  label:"Minimum Amount",   type:"number", placeholder:"100"},
                  {name:"maximum_discount",label:"Max Discount",     type:"number", placeholder:"500"},
                  {name:"usage_limit",     label:"Total Usage Limit",type:"number", placeholder:"∞"},
                  {name:"per_user_limit",  label:"Per User Limit",   type:"number", placeholder:"1"},
                  {name:"start_date",      label:"Start Date *",     type:"date"},
                  {name:"expiry_date",     label:"Expiry Date *",    type:"date"},
                ].map(f=>(
                  <div key={f.name}>
                    <label style={{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6}}>{f.label}</label>
                    {f.type==="select"
                      ? <select name={f.name} value={form[f.name]} onChange={handleChange} onFocus={()=>setFocused(f.name)} onBlur={()=>setFocused(null)} style={{...inp(focused,f.name),appearance:"none"}}>
                          <option value="percentage">Percentage (%)</option>
                          <option value="fixed">Fixed Amount (₹)</option>
                        </select>
                      : <input type={f.type} name={f.name} placeholder={f.placeholder||""} value={form[f.name]} onChange={handleChange}
                          onFocus={()=>setFocused(f.name)} onBlur={()=>setFocused(null)} style={inp(focused,f.name)}/>
                    }
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:10}}>
                <button type="submit" disabled={saving}
                  style={{padding:"13px 28px",background:saving?"#94A3B8":"var(--accent)",color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:700,cursor:saving?"not-allowed":"pointer"}}>
                  {saving?"Creating...":"Create Coupon"}
                </button>
                <button type="button" onClick={()=>{setShowForm(false);setForm(EMPTY_FORM);}}
                  style={{padding:"13px 22px",background:"#F1F5F9",border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:"var(--navy)",cursor:"pointer"}}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Coupon list */}
        {loading ? <div className="form-card">{[0,1,2].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div> : (
          coupons.length===0 ? (
            <div style={{background:"#fff",borderRadius:20,padding:"60px 24px",textAlign:"center",border:"1px solid #F1F5F9"}}>
              <Tag size={36} color="#E2E8F0" style={{marginBottom:12}}/>
              <p style={{color:"var(--text-muted)",margin:0}}>No coupons yet. Create your first one.</p>
            </div>
          ) : (
            <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>
              <table className="theme-table">
                <thead><tr>
                  <th style={{textAlign:"left",paddingLeft:16}}>Coupon</th>
                  <th>Discount</th><th>Min. Amount</th><th>Usage</th><th>Validity</th><th>Status</th>
                </tr></thead>
                <tbody>
                  {coupons.map(c=>{
                    const expired = new Date(c.expiry_date)<new Date();
                    return (
                      <tr key={c.id}>
                        <td style={{textAlign:"left",paddingLeft:16}}>
                          <div style={{fontFamily:"monospace",fontWeight:700,color:"var(--accent)",fontSize:14,marginBottom:2}}>{c.coupon_code}</div>
                          <div style={{fontWeight:600,color:"var(--navy)",fontSize:13}}>{c.title}</div>
                          {c.description && <div style={{fontSize:12,color:"var(--text-muted)"}}>{c.description}</div>}
                        </td>
                        <td>
                          <div style={{fontWeight:800,color:"var(--navy)",fontSize:16}}>{c.discount_type==="percentage"?`${c.discount_value}%`:`₹${c.discount_value}`}</div>
                          <div style={{fontSize:12,color:"var(--text-muted)",textTransform:"capitalize"}}>{c.discount_type}</div>
                        </td>
                        <td><span style={{fontWeight:600,color:"var(--navy)"}}>₹{c.minimum_amount||0}</span></td>
                        <td>
                          <div style={{fontWeight:600,color:"var(--navy)"}}>{c.usage_limit||"∞"}</div>
                          <div style={{fontSize:12,color:"var(--text-muted)"}}>Per user: {c.per_user_limit||"∞"}</div>
                        </td>
                        <td>
                          <div style={{fontSize:13,color:"var(--navy)",fontWeight:500}}>{new Date(c.start_date).toLocaleDateString()}</div>
                          <div style={{fontSize:12,color:expired?"#F44336":"var(--text-muted)"}}>{new Date(c.expiry_date).toLocaleDateString()}</div>
                        </td>
                        <td>
                          <span className={`status-chip ${c.status==="active"&&!expired?"status-completed":"status-cancelled"}`}>
                            <span className="status-dot"/> {expired?"expired":c.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}
