"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getRevenueAnalytics, getRideAnalytics } from "@/services/dashboardService";
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Tooltip, Legend,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import { IndianRupee, TrendingUp, Route, RefreshCw } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const STATUS_COLORS = {
  completed: "#3A8523",
  requested: "#FF9800",
  accepted:  "#2196F3",
  started:   "#9C27B0",
  cancelled: "#F44336",
};

export default function AnalyticsPage() {
  const [revenueData, setRevenueData] = useState([]);
  const [rideData,    setRideData]    = useState([]);
  const [loading,     setLoading]     = useState(true);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const [rev, rides] = await Promise.all([getRevenueAnalytics(), getRideAnalytics()]);
      setRevenueData(rev.data.data   || []);
      setRideData(rides.data.data    || []);
    } catch(e){ console.log(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAnalytics(); }, [loadAnalytics]);

  const totalRevenue   = revenueData.reduce((s,d)=>s+Number(d.revenue||0),0);
  const totalRides     = rideData.reduce((s,d)=>s+Number(d.total||0),0);
  const completed      = rideData.find(d=>d.ride_status==="completed")?.total||0;
  const completionRate = totalRides>0?((completed/totalRides)*100).toFixed(1):0;

  const barData = {
    labels: revenueData.map(d=>d.date),
    datasets:[{
      label:"Revenue (₹)",
      data: revenueData.map(d=>d.revenue),
      backgroundColor:"rgba(27,48,73,0.85)",
      borderRadius:8,
      borderSkipped:false,
      hoverBackgroundColor:"#CE6A6C",
    }],
  };

  const barOptions = {
    responsive:true, maintainAspectRatio:true,
    plugins:{
      legend:{display:false},
      tooltip:{
        backgroundColor:"#1B3049",titleColor:"#94A3B8",bodyColor:"#fff",padding:12,
        callbacks:{label:ctx=>` ₹${Number(ctx.raw).toLocaleString()}`},
      },
    },
    scales:{
      x:{grid:{display:false},ticks:{color:"#94A3B8",font:{size:12}},border:{display:false}},
      y:{grid:{color:"#F1F5F9"},ticks:{color:"#94A3B8",font:{size:12},callback:v=>`₹${Number(v).toLocaleString()}`},border:{display:false}},
    },
  };

  const pieColors = rideData.map(d=>STATUS_COLORS[d.ride_status]||"#94A3B8");
  const pieData = {
    labels: rideData.map(d=>d.ride_status.charAt(0).toUpperCase()+d.ride_status.slice(1)),
    datasets:[{
      data:rideData.map(d=>d.total),
      backgroundColor:pieColors,
      borderColor:"#fff",
      borderWidth:3,
      hoverOffset:8,
    }],
  };
  const pieOptions = {
    responsive:true,maintainAspectRatio:true,
    plugins:{
      legend:{display:false},
      tooltip:{
        backgroundColor:"#1B3049",titleColor:"#94A3B8",bodyColor:"#fff",padding:12,
        callbacks:{label:ctx=>` ${ctx.label}: ${ctx.raw} rides`},
      },
    },
  };

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">Revenue Analytics</div>
            <div className="page-subtitle">Platform performance and ride metrics overview</div>
          </div>
          <button onClick={loadAnalytics} style={{display:"flex",alignItems:"center",gap:8,padding:"10px 16px",background:"#fff",border:"1.5px solid #E2E8F0",borderRadius:10,fontSize:14,fontWeight:600,color:"var(--navy)",cursor:"pointer"}}>
            <RefreshCw size={15}/> Refresh
          </button>
        </div>

        {loading ? (
          <div className="form-card">{[0,1,2].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>
        ):(
          <>
            {/* Summary stat cards */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginBottom:28}}>
              <div style={{background:"var(--navy)",borderRadius:18,padding:"24px",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",width:180,height:180,borderRadius:"50%",background:"rgba(206,106,108,0.08)",top:-50,right:-50}}/>
                <div style={{width:42,height:42,borderRadius:12,background:"rgba(206,106,108,0.2)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
                  <IndianRupee size={20} color="var(--accent)"/>
                </div>
                <p style={{margin:"0 0 8px",color:"#94A3B8",fontSize:13,fontWeight:500}}>Total Revenue</p>
                <h2 style={{margin:0,fontSize:32,fontWeight:800,color:"#fff",letterSpacing:"-0.5px"}}>₹{totalRevenue.toLocaleString()}</h2>
              </div>
              {[
                {label:"Total Rides",      value:totalRides,           icon:Route,      accent:"#4F86C6"},
                {label:"Completion Rate",  value:`${completionRate}%`, icon:TrendingUp, accent:"#3A8523"},
              ].map(s=>(
                <div key={s.label} style={{background:"#fff",borderRadius:18,padding:"24px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.accent}`}}>
                  <div style={{width:42,height:42,borderRadius:12,background:`${s.accent}15`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
                    <s.icon size={20} color={s.accent}/>
                  </div>
                  <p style={{margin:"0 0 8px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{s.label}</p>
                  <h2 style={{margin:0,fontSize:32,fontWeight:800,color:"var(--navy)",letterSpacing:"-0.5px"}}>{s.value}</h2>
                </div>
              ))}
            </div>

            {/* Charts row */}
            <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:24}}>

              {/* Bar */}
              <div style={{background:"#fff",borderRadius:20,padding:"28px 32px",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)"}}>
                <h3 style={{margin:"0 0 4px",fontSize:17,fontWeight:700,color:"var(--navy)"}}>Daily Revenue</h3>
                <p style={{margin:"0 0 22px",fontSize:13,color:"var(--text-muted)"}}>Revenue earned per day</p>
                {revenueData.length===0
                  ? <div className="empty-state"><p>No revenue data available.</p></div>
                  : <Bar data={barData} options={barOptions}/>
                }
              </div>

              {/* Pie + legend */}
              <div style={{background:"#fff",borderRadius:20,padding:"28px 32px",border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)"}}>
                <h3 style={{margin:"0 0 4px",fontSize:17,fontWeight:700,color:"var(--navy)"}}>Ride Breakdown</h3>
                <p style={{margin:"0 0 22px",fontSize:13,color:"var(--text-muted)"}}>Distribution by status</p>
                {rideData.length===0
                  ? <div className="empty-state"><p>No ride data available.</p></div>
                  : <>
                      <div style={{maxWidth:240,margin:"0 auto 24px"}}><Pie data={pieData} options={pieOptions}/></div>
                      <div style={{display:"flex",flexDirection:"column",gap:10}}>
                        {rideData.map(d=>{
                          const color=STATUS_COLORS[d.ride_status]||"#94A3B8";
                          const pct=totalRides>0?((d.total/totalRides)*100).toFixed(1):0;
                          return (
                            <div key={d.ride_status} style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                              <div style={{display:"flex",alignItems:"center",gap:10}}>
                                <div style={{width:10,height:10,borderRadius:"50%",background:color}}/>
                                <span style={{fontSize:14,color:"#374151",fontWeight:500,textTransform:"capitalize"}}>{d.ride_status}</span>
                              </div>
                              <div style={{display:"flex",alignItems:"center",gap:10}}>
                                <span style={{fontSize:13,color:"var(--text-muted)"}}>{pct}%</span>
                                <span style={{fontSize:14,fontWeight:700,color:"var(--navy)",minWidth:28,textAlign:"right"}}>{d.total}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                }
              </div>
            </div>
          </>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}