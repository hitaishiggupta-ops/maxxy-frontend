"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";
import { rechargeWallet, getWalletHistory } from "@/services/paymentService";
import { Wallet, ArrowDownLeft, ArrowUpRight, Plus, CheckCircle, XCircle, RefreshCw } from "lucide-react";

const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000];

export default function WalletPage() {
  const [amount, setAmount]     = useState("");
  const [history, setHistory]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [recharging, setRecharging] = useState(false);
  const [toast, setToast]       = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchHistory = useCallback(async () => {
    try {
      const res = await getWalletHistory();
      setHistory(res.data.data || []);
    } catch (e) {
      showToast("error", "Failed to load wallet history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  // Auto-refresh every 30s so wallet balance updates after ride payments
  useEffect(() => {
    const interval = setInterval(fetchHistory, 30000);
    return () => clearInterval(interval);
  }, [fetchHistory]);

  // Current balance = latest balance_after in the history
  const balance = history.length > 0
    ? Number(history[history.length - 1].balance_after)
    : 0;

  const totalCredited = history
    .filter(t => t.transaction_type === "credit")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalDebited = history
    .filter(t => t.transaction_type === "debit")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const handleRecharge = async () => {
    const val = Number(amount);
    if (!val || val < 10) { showToast("error", "Minimum recharge amount is ₹10"); return; }
    if (val > 50000)       { showToast("error", "Maximum recharge amount is ₹50,000"); return; }
    try {
      setRecharging(true);
      await rechargeWallet({ amount: val });
      showToast("success", `₹${val} added to your wallet!`);
      setAmount("");
      fetchHistory();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Recharge failed. Please try again.");
    } finally {
      setRecharging(false);
    }
  };

  const fmt = (n) => Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 });
  const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" });

  return (
    <ProtectedRoute>
      <RoleProtected allowedRoles={["customer"]}>
        <DashboardLayout>

          {/* Toast */}
          {toast && (
            <div style={{ position:"fixed", top:24, right:24, zIndex:999, background: toast.type==="success"?"#F0FDF4":"#FFF1EE", border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`, color: toast.type==="success"?"#15803D":"#DC2626", padding:"14px 20px", borderRadius:12, fontSize:14, fontWeight:600, display:"flex", alignItems:"center", gap:10, boxShadow:"0 8px 24px rgba(0,0,0,0.1)" }}>
              {toast.type==="success" ? <CheckCircle size={18}/> : <XCircle size={18}/>}
              {toast.msg}
            </div>
          )}

          {/* Page header */}
          <div className="page-header">
            <div>
              <div className="page-title">My Wallet</div>
              <div className="page-subtitle">Manage your balance and track transactions</div>
            </div>
            <button onClick={fetchHistory} style={{ display:"flex", alignItems:"center", gap:8, background:"#fff", border:"1.5px solid #E2E8F0", borderRadius:10, padding:"10px 16px", fontSize:14, fontWeight:600, color:"var(--navy)", cursor:"pointer" }}>
              <RefreshCw size={15}/> Refresh
            </button>
          </div>

          {/*  BALANCE + STAT CARDS  */}
          {loading ? (
            <div className="form-card">
              {[0,1,2].map(i => <div key={i} className="skeleton-row" style={{ marginBottom:12 }}/>)}
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr 1fr", gap:20, marginBottom:28 }}>

              {/* Main balance card */}
              <div style={{ background:"var(--navy)", borderRadius:20, padding:"32px 36px", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", width:220, height:220, borderRadius:"50%", background:"rgba(206,106,108,0.1)", top:-60, right:-60 }}/>
                <div style={{ position:"absolute", width:150, height:150, borderRadius:"50%", background:"rgba(255,255,255,0.04)", bottom:-40, left:-20 }}/>
                <div style={{ position:"relative", zIndex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                    <div style={{ width:38, height:38, borderRadius:12, background:"rgba(206,106,108,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Wallet size={18} color="var(--accent)"/>
                    </div>
                    <span style={{ color:"#94A3B8", fontSize:13, fontWeight:600, letterSpacing:"0.5px" }}>CURRENT BALANCE</span>
                  </div>
                  <div style={{ fontSize:48, fontWeight:800, color:"#fff", letterSpacing:"-1px", lineHeight:1 }}>
                    ₹{fmt(balance)}
                  </div>
                  <div style={{ color:"#64748B", fontSize:13, marginTop:12 }}>Available for ride payments</div>
                </div>
              </div>

              {/* Total credited */}
              <div style={{ background:"#F0FDF4", borderRadius:20, padding:"24px", border:"1px solid #BBF7D0" }}>
                <div style={{ width:40, height:40, borderRadius:12, background:"#DCFCE7", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16 }}>
                  <ArrowDownLeft size={18} color="#3A8523"/>
                </div>
                <div style={{ fontSize:12, color:"#64748B", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:8 }}>Total Added</div>
                <div style={{ fontSize:28, fontWeight:800, color:"#3A8523", letterSpacing:"-0.5px" }}>₹{fmt(totalCredited)}</div>
                <div style={{ fontSize:13, color:"#64748B", marginTop:6 }}>
                  {history.filter(t => t.transaction_type==="credit").length} transactions
                </div>
              </div>

              {/* Total debited */}
              <div style={{ background:"#FFF1EE", borderRadius:20, padding:"24px", border:"1px solid #FECACA" }}>
                <div style={{ width:40, height:40, borderRadius:12, background:"#FFEBEE", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16 }}>
                  <ArrowUpRight size={18} color="var(--accent)"/>
                </div>
                <div style={{ fontSize:12, color:"#64748B", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:8 }}>Total Spent</div>
                <div style={{ fontSize:28, fontWeight:800, color:"var(--accent)", letterSpacing:"-0.5px" }}>₹{fmt(totalDebited)}</div>
                <div style={{ fontSize:13, color:"#64748B", marginTop:6 }}>
                  {history.filter(t => t.transaction_type==="debit").length} transactions
                </div>
              </div>
            </div>
          )}

          {/*  RECHARGE CARD  */}
          <div style={{ background:"#fff", borderRadius:20, padding:"28px 32px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)", marginBottom:24 }}>
            <h3 style={{ margin:"0 0 6px", fontSize:18, fontWeight:700, color:"var(--navy)" }}>Add Money</h3>
            <p style={{ margin:"0 0 22px", fontSize:14, color:"#64748B" }}>Add funds to your wallet for seamless ride payments</p>

            {/* Quick amounts */}
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:18 }}>
              {QUICK_AMOUNTS.map(q => (
                <button
                  key={q}
                  onClick={() => setAmount(String(q))}
                  style={{
                    padding:"10px 18px",
                    border:`1.5px solid ${amount===String(q) ? "var(--navy)" : "#E2E8F0"}`,
                    borderRadius:10,
                    background: amount===String(q) ? "var(--navy)" : "#fff",
                    color: amount===String(q) ? "#fff" : "var(--navy)",
                    fontWeight:700, fontSize:14, cursor:"pointer",
                    transition:"all 0.2s",
                  }}
                >
                  + ₹{q}
                </button>
              ))}
            </div>

            {/* Custom amount + button */}
            <div style={{ display:"flex", gap:12 }}>
              <div style={{ position:"relative", flex:1 }}>
                <span style={{ position:"absolute", left:16, top:"50%", transform:"translateY(-50%)", fontWeight:700, color:"#94A3B8", fontSize:16 }}>₹</span>
                <input
                  type="number"
                  placeholder="Enter custom amount"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  style={{ width:"100%", padding:"15px 16px 15px 36px", border:"1.5px solid #E2E8F0", borderRadius:12, fontSize:16, fontWeight:600, outline:"none", boxSizing:"border-box", fontFamily:"inherit", color:"var(--navy)" }}
                  onFocus={e => e.currentTarget.style.borderColor="var(--navy)"}
                  onBlur={e => e.currentTarget.style.borderColor="#E2E8F0"}
                />
              </div>
              <button
                onClick={handleRecharge}
                disabled={recharging || !amount}
                style={{ padding:"15px 28px", background: recharging||!amount ? "#94A3B8" : "var(--accent)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor: recharging||!amount ? "not-allowed" : "pointer", display:"flex", alignItems:"center", gap:8, whiteSpace:"nowrap", boxShadow: !recharging&&amount ? "0 4px 14px rgba(206,106,108,0.35)" : "none" }}
              >
                <Plus size={18}/>
                {recharging ? "Processing..." : "Add Money"}
              </button>
            </div>
          </div>

          {/*  TRANSACTION HISTORY  */}
          <div style={{ background:"#fff", borderRadius:20, padding:"28px 32px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <div>
                <h3 style={{ margin:"0 0 4px", fontSize:18, fontWeight:700, color:"var(--navy)" }}>Transaction History</h3>
                <p style={{ margin:0, fontSize:13, color:"#64748B" }}>{history.length} total transactions</p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <Wallet size={36} color="#E2E8F0" style={{ marginBottom:12 }}/>
                <p style={{ margin:0, color:"#94A3B8" }}>No transactions yet. Add money to get started.</p>
              </div>
            ) : (
              <div>
                {[...history].reverse().map((item, i) => {
                  const isCredit = item.transaction_type === "credit";
                  const categoryLabel = {
                    wallet_recharge: "Wallet Recharge",
                    ride_payment:    "Ride Payment",
                    refund:          "Refund",
                  }[item.transaction_category] || item.transaction_category || item.transaction_type;

                  return (
                    <div key={item.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0", borderBottom: i < history.length-1 ? "1px solid #F8FAFC" : "none" }}>

                      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                        <div style={{ width:42, height:42, borderRadius:12, background: isCredit ? "#F0FDF4" : "#FFF1EE", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          {isCredit
                            ? <ArrowDownLeft size={18} color="#3A8523"/>
                            : <ArrowUpRight  size={18} color="var(--accent)"/>
                          }
                        </div>
                        <div>
                          <div style={{ fontWeight:700, color:"var(--navy)", fontSize:15 }}>{categoryLabel}</div>
                          <div style={{ fontSize:12, color:"#94A3B8", marginTop:3 }}>
                            {item.remarks && <span>{item.remarks} · </span>}
                            {item.created_at ? fmtDate(item.created_at) : ""}
                          </div>
                          {item.balance_after != null && (
                            <div style={{ fontSize:12, color:"#CBD5E1", marginTop:2 }}>
                              Balance after: ₹{fmt(item.balance_after)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:18, fontWeight:800, color: isCredit ? "#3A8523" : "var(--accent)", letterSpacing:"-0.5px" }}>
                          {isCredit ? "+" : "−"}₹{fmt(item.amount)}
                        </div>
                        <span style={{ display:"inline-flex", alignItems:"center", gap:5, background: isCredit?"#F0FDF4":"#FFF1EE", color: isCredit?"#3A8523":"var(--accent)", padding:"3px 10px", borderRadius:999, fontSize:11, fontWeight:700, marginTop:4 }}>
                          <span style={{ width:5, height:5, borderRadius:"50%", background: isCredit?"#3A8523":"var(--accent)" }}/>
                          {isCredit ? "Credit" : "Debit"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </DashboardLayout>
      </RoleProtected>
    </ProtectedRoute>
  );
}