"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";
import { getDriverAnalytics } from "@/services/dashboardService";
import { Truck, IndianRupee, Route, Trophy, TrendingUp, Medal, Award, Star } from "lucide-react";

const RANK_META = {
  1: { color:"#F59E0B", bg:"rgba(245,158,11,0.12)", border:"rgba(245,158,11,0.3)", icon: Trophy  },
  2: { color:"#64748B", bg:"rgba(100,116,139,0.1)",  border:"rgba(100,116,139,0.2)", icon: Award  },
  3: { color:"#B45309", bg:"rgba(180,83,9,0.1)",     border:"rgba(180,83,9,0.2)",    icon: Star   },
};

export default function DriverAnalyticsPage() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const r = await getDriverAnalytics();
      setDrivers(r.data.data || []);
    } catch(e){ console.log(e); } finally{ setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const sorted = [...drivers].sort((a,b)=>Number(b.total_earnings||0)-Number(a.total_earnings||0));
  const totalEarnings = drivers.reduce((s,d)=>s+Number(d.total_earnings||0),0);
  const totalRides    = drivers.reduce((s,d)=>s+Number(d.total_rides||0),0);
  const avgEarnings   = drivers.length>0?(totalEarnings/drivers.length).toFixed(0):0;

  const topDriver = sorted[0];

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        <div className="page-header">
          <div>
            <div className="page-title">Driver Analytics</div>
            <div className="page-subtitle">Performance leaderboard and earnings breakdown</div>
          </div>
        </div>

        {loading ? (
          <div className="form-card">{[0,1,2].map(i=><div key={i} className="skeleton-row" style={{marginBottom:12}}/>)}</div>
        ):(
          <>
            {/* Summary cards */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20,marginBottom:28}}>
              {[
                {label:"Total Drivers",     value:drivers.length,              icon:Truck,       accent:"#4F86C6"},
                {label:"Total Earnings",    value:`₹${totalEarnings.toLocaleString()}`, icon:IndianRupee, accent:"#3A8523"},
                {label:"Total Rides",       value:totalRides,                  icon:Route,       accent:"#8E7CC3"},
                {label:"Avg. Per Driver",   value:`₹${Number(avgEarnings).toLocaleString()}`, icon:TrendingUp, accent:"var(--accent)"},
              ].map(s=>(
                <div key={s.label} style={{background:"#fff",borderRadius:18,padding:"22px 24px",border:"1px solid #F1F5F9",boxShadow:"0 4px 16px rgba(16,24,40,0.04)",borderTop:`3px solid ${s.accent}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <p style={{margin:"0 0 10px",color:"var(--text-muted)",fontSize:13,fontWeight:500}}>{s.label}</p>
                    <h2 style={{margin:0,fontSize:26,fontWeight:800,color:"var(--navy)"}}>{s.value}</h2>
                  </div>
                  <div style={{width:42,height:42,borderRadius:12,background:`${s.accent}15`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <s.icon size={20} color={s.accent}/>
                  </div>
                </div>
              ))}
            </div>

            {/* Top driver spotlight */}
            {topDriver && (
              <div style={{background:"var(--navy)",borderRadius:20,padding:"24px 28px",marginBottom:24,display:"flex",alignItems:"center",gap:24,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",width:280,height:280,borderRadius:"50%",background:"rgba(206,106,108,0.07)",top:-100,right:-60}}/>
                <div style={{width:60,height:60,borderRadius:"50%",background:"rgba(245,158,11,0.15)",border:"2px solid rgba(245,158,11,0.35)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <Trophy size={28} color="#F59E0B" />
                </div>
                <div style={{flex:1,position:"relative",zIndex:1}}>
                  <div style={{fontSize:12,color:"#94A3B8",fontWeight:700,textTransform:"uppercase",letterSpacing:"1px",marginBottom:6}}>Top Earning Driver</div>
                  <div style={{fontSize:22,fontWeight:800,color:"#fff",marginBottom:4}}>{topDriver.name}</div>
                  <div style={{display:"flex",gap:24}}>
                    <div style={{fontSize:13,color:"#94A3B8"}}>
                      Earnings: <span style={{color:"#fff",fontWeight:700}}>₹{Number(topDriver.total_earnings||0).toLocaleString()}</span>
                    </div>
                    <div style={{fontSize:13,color:"#94A3B8"}}>
                      Rides: <span style={{color:"#fff",fontWeight:700}}>{topDriver.total_rides}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Leaderboard table */}
            {sorted.length===0 ? (
              <div style={{background:"#fff",borderRadius:20,padding:"60px 24px",textAlign:"center",border:"1px solid #F1F5F9"}}>
                <Trophy size={36} color="#E2E8F0" style={{marginBottom:12}}/>
                <p style={{color:"var(--text-muted)",margin:0}}>No driver data available yet.</p>
              </div>
            ):(
              <div style={{background:"#fff",borderRadius:20,border:"1px solid #F1F5F9",boxShadow:"0 4px 24px rgba(16,24,40,0.04)",overflow:"hidden"}}>

                <div style={{padding:"20px 24px",borderBottom:"1px solid #F1F5F9",display:"flex",alignItems:"center",gap:8}}>
                  <Medal size={18} color="var(--accent)"/>
                  <span style={{fontSize:16,fontWeight:700,color:"var(--navy)"}}>Earnings Leaderboard</span>
                </div>

                <table className="theme-table">
                  <thead>
                    <tr>
                      <th style={{width:60}}>Rank</th>
                      <th style={{textAlign:"left",paddingLeft:16}}>Driver</th>
                      <th>Total Rides</th>
                      <th>Total Earnings</th>
                      <th>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((driver, i) => {
                      const rank = i+1;
                      const share= totalEarnings>0?((Number(driver.total_earnings||0)/totalEarnings)*100).toFixed(1):0;
                      return (
                        <tr key={driver.id}>
                          <td>
                            {RANK_META[rank] ? (() => {
                              const { color, bg, border, icon: RankIcon } = RANK_META[rank];
                              return (
                                <div style={{width:32,height:32,borderRadius:8,background:bg,border:`1.5px solid ${border}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto"}}>
                                  <RankIcon size={16} color={color}/>
                                </div>
                              );
                            })()
                              : <span style={{fontWeight:700,color:"var(--text-muted)",fontSize:15}}>#{rank}</span>
                            }
                          </td>
                          <td style={{textAlign:"left",paddingLeft:16}}>
                            <div style={{display:"flex",alignItems:"center",gap:12}}>
                              <div style={{width:36,height:36,borderRadius:"50%",background:rank===1?"rgba(245,158,11,0.15)":"var(--accent-light)",border:rank===1?"1.5px solid rgba(245,158,11,0.4)":undefined,color:rank===1?"#B45309":"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:15,flexShrink:0}}>
                                {driver.name?.charAt(0)?.toUpperCase()}
                              </div>
                              <span style={{fontWeight:600,color:"var(--navy)",fontSize:14}}>{driver.name}</span>
                            </div>
                          </td>
                          <td style={{fontWeight:600,color:"var(--navy)"}}>{driver.total_rides}</td>
                          <td>
                            <strong style={{fontSize:15,color:"#3A8523"}}>₹{Number(driver.total_earnings||0).toLocaleString()}</strong>
                          </td>
                          <td>
                            <div style={{display:"flex",alignItems:"center",gap:10}}>
                              <div style={{flex:1,height:6,borderRadius:999,background:"#F1F5F9",overflow:"hidden",minWidth:80}}>
                                <div style={{height:"100%",borderRadius:999,background:"var(--navy)",width:`${share}%`,transition:"width 0.4s"}}/>
                              </div>
                              <span style={{fontSize:13,color:"var(--text-muted)",minWidth:36,textAlign:"right"}}>{share}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}