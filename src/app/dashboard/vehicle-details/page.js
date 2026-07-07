"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtected from "@/components/RoleProtected";
import { getMyVehicle, updateVehicle, addVehicle } from "@/services/vehicleService";
import { getVehicleCategories } from "@/services/vehicleService";
import {
  Car, Hash, Palette, Building2, FileText,
  Shield, CheckCircle, XCircle, AlertCircle,
} from "lucide-react";

const FIELDS = [
  { name:"vehicle_number",      label:"Vehicle Number",      placeholder:"e.g. RJ14CA1234",  icon:Hash,       type:"text" },
  { name:"vehicle_model",       label:"Vehicle Model",       placeholder:"e.g. Swift Dzire",  icon:Car,        type:"text" },
  { name:"vehicle_company",     label:"Manufacturer",        placeholder:"e.g. Maruti Suzuki", icon:Building2,  type:"text" },
  { name:"vehicle_color",       label:"Vehicle Color",       placeholder:"e.g. White",        icon:Palette,    type:"text" },
  { name:"registration_number", label:"Registration Number", placeholder:"e.g. RJ14 2024 001234", icon:FileText, type:"text" },
  { name:"insurance_expiry",    label:"Insurance Expiry",    placeholder:"",                  icon:Shield,     type:"date" },
];


export default function VehiclePage() {
  const [vehicle, setVehicle] = useState({
    vehicle_category_id: 1,
    vehicle_number: "", vehicle_model: "",
    vehicle_company: "", vehicle_color: "",
    registration_number: "", insurance_expiry: "",
    status: "active",
  });
  const [categories, setCategories] = useState([]);
  const [exists, setExists]   = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState(null);
  const [focused, setFocused] = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchVehicle = useCallback(async () => {
    try {
      const [vehicleRes, catRes] = await Promise.all([
        getMyVehicle(),
        getVehicleCategories(),
      ]);
      setCategories(catRes.data.data || []);
      if (vehicleRes.data.data) {
        const data = vehicleRes.data.data;
        if (data.insurance_expiry) {
  const d = new Date(data.insurance_expiry);

  data.insurance_expiry =
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
        setVehicle(data);
        setExists(true);
      }
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchVehicle(); }, [fetchVehicle]);

  const handleChange = (e) =>
    setVehicle({ ...vehicle, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!vehicle.vehicle_number || !vehicle.vehicle_model) {
      showToast("error", "Vehicle number and model are required");
      return;
    }
    try {
      setSaving(true);
      if (exists) {
        await updateVehicle(vehicle);
        showToast("success", "Vehicle updated successfully");
      } else {
        await addVehicle(vehicle);
        showToast("success", "Vehicle added successfully");
        setExists(true);
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to save vehicle details");
    } finally {
      setSaving(false);
    }
  };

  const insuranceExpiry = vehicle.insurance_expiry
  ? new Date(vehicle.insurance_expiry)
  : null;
  const today           = new Date();
  const daysToExpiry    = insuranceExpiry ? Math.ceil((insuranceExpiry - today) / (1000 * 60 * 60 * 24)) : null;
  const insuranceStatus =
    daysToExpiry === null ? null :
    daysToExpiry < 0      ? "expired" :
    daysToExpiry < 30     ? "expiring" : "valid";

  const inputStyle = (name) => ({
    width: "100%", padding: "13px 14px 13px 44px",
    border: `1.5px solid ${focused === name ? "var(--navy)" : "#E2E8F0"}`,
    borderRadius: 12, fontSize: 15, outline: "none",
    boxSizing: "border-box", fontFamily: "inherit",
    color: "#0F172A", background: "#fff",
    transition: "border-color 0.2s",
  });

  return (
    <ProtectedRoute>
      <RoleProtected allowedRoles={["driver"]}>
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
              <div className="page-title">Vehicle Details</div>
              <div className="page-subtitle">
                {exists ? "Update your registered vehicle information" : "Register your vehicle to start accepting rides"}
              </div>
            </div>
            {exists && (
              <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"#F0FDF4", border:"1px solid #BBF7D0", color:"#3A8523", padding:"8px 16px", borderRadius:999, fontSize:13, fontWeight:600 }}>
                <CheckCircle size={14}/> Vehicle Registered
              </div>
            )}
          </div>

          {loading ? (
            <div className="form-card">
              {[0,1,2,3].map(i => <div key={i} className="skeleton-row" style={{ marginBottom:12 }}/>)}
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:24, alignItems:"start" }}>

              {/* ── MAIN FORM ── */}
              <div style={{ background:"#fff", borderRadius:20, padding:"32px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)" }}>

                <h3 style={{ margin:"0 0 24px", fontSize:17, fontWeight:700, color:"var(--navy)" }}>
                  Vehicle Information
                </h3>

                {/* Category selector */}
                <div style={{ marginBottom:20 }}>
                  <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#374151", marginBottom:8 }}>
                    Vehicle Category
                  </label>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setVehicle({ ...vehicle, vehicle_category_id: cat.id })}
                        style={{
                          padding:"12px 8px",
                          border:`2px solid ${vehicle.vehicle_category_id===cat.id ? "var(--navy)" : "#E2E8F0"}`,
                          borderRadius:12,
                          background: vehicle.vehicle_category_id===cat.id ? "var(--navy)" : "#fff",
                          color: vehicle.vehicle_category_id===cat.id ? "#fff" : "#64748B",
                          fontWeight:700, fontSize:13, cursor:"pointer",
                          transition:"all 0.2s",
                        }}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ height:1, background:"#F1F5F9", margin:"20px 0" }}/>

                {/* Fields grid */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
                  {FIELDS.map(({ name, label, placeholder, icon: Icon, type }) => (
                    <div key={name}>
                      <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#374151", marginBottom:8 }}>
                        {label}
                      </label>
                      <div style={{ position:"relative" }}>
                        <Icon size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                        <input
                          type={type}
                          name={name}
                          placeholder={placeholder}
                          value={vehicle[name] || ""}
                          onChange={handleChange}
                          onFocus={() => setFocused(name)}
                          onBlur={() => setFocused(null)}
                          style={inputStyle(name)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ height:1, background:"#F1F5F9", margin:"24px 0" }}/>

                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  style={{ padding:"15px 32px", background: saving ? "#94A3B8" : "var(--accent)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor: saving ? "not-allowed" : "pointer", boxShadow: !saving ? "0 4px 14px rgba(206,106,108,0.35)" : "none" }}
                >
                  {saving ? "Saving..." : exists ? "Update Vehicle" : "Register Vehicle"}
                </button>
              </div>

              {/* ── RIGHT PANEL ── */}
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

                {/* Vehicle summary card */}
                {exists && (
                  <div style={{ background:"var(--navy)", borderRadius:20, padding:"24px", position:"relative", overflow:"hidden" }}>
                    <div style={{ position:"absolute", width:200, height:200, borderRadius:"50%", background:"rgba(206,106,108,0.08)", top:-60, right:-60 }}/>
                    <div style={{ position:"relative", zIndex:1 }}>
                      <div style={{ width:48, height:48, borderRadius:14, background:"rgba(206,106,108,0.2)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16 }}>
                        <Car size={24} color="var(--accent)"/>
                      </div>
                      <div style={{ fontSize:22, fontWeight:800, color:"#fff", marginBottom:4 }}>
                        {vehicle.vehicle_number || "—"}
                      </div>
                      <div style={{ color:"#94A3B8", fontSize:14, marginBottom:2 }}>{vehicle.vehicle_model || "—"}</div>
                      <div style={{ color:"#64748B", fontSize:13 }}>{vehicle.vehicle_company || ""} {vehicle.vehicle_color ? `· ${vehicle.vehicle_color}` : ""}</div>
                    </div>
                  </div>
                )}

                {/* Insurance status */}
                {insuranceExpiry && (
                  <div style={{
                    background: insuranceStatus==="valid" ? "#F0FDF4" : insuranceStatus==="expiring" ? "#FFFBEB" : "#FFF1EE",
                    border:`1px solid ${insuranceStatus==="valid"?"#BBF7D0":insuranceStatus==="expiring"?"#FDE68A":"#FECACA"}`,
                    borderRadius:16, padding:"18px 20px",
                  }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                      {insuranceStatus==="valid"
                        ? <CheckCircle  size={18} color="#3A8523"/>
                        : <AlertCircle  size={18} color={insuranceStatus==="expiring"?"#D97706":"#DC2626"}/>
                      }
                      <span style={{ fontWeight:700, fontSize:14, color: insuranceStatus==="valid"?"#3A8523":insuranceStatus==="expiring"?"#D97706":"#DC2626" }}>
                        Insurance {insuranceStatus==="valid" ? "Valid" : insuranceStatus==="expiring" ? "Expiring Soon" : "Expired"}
                      </span>
                    </div>
                    <div style={{ fontSize:13, color:"#64748B" }}>
                      {insuranceStatus==="expired"
                        ? `Expired ${Math.abs(daysToExpiry)} day${Math.abs(daysToExpiry)!==1?"s":""} ago — please renew immediately`
                        : insuranceStatus==="expiring"
                        ? `Expires in ${daysToExpiry} day${daysToExpiry!==1?"s":""} — renew before it lapses`
                        : `Valid for ${daysToExpiry} more day${daysToExpiry!==1?"s":""}`
                      }
                    </div>
                  </div>
                )}

                {/* Tips card */}
                <div style={{ background:"#F8FAFC", borderRadius:16, padding:"18px 20px", border:"1px solid #F1F5F9" }}>
                  <h4 style={{ margin:"0 0 12px", fontSize:14, fontWeight:700, color:"var(--navy)" }}>Quick Tips</h4>
                  {[
                    "Keep your registration and insurance details up to date",
                    "Vehicle number must match your RC book exactly",
                    "Renew insurance before expiry to avoid ride suspension",
                  ].map((tip, i) => (
                    <div key={i} style={{ display:"flex", gap:10, marginBottom:i<2?10:0 }}>
                      <div style={{ width:5, height:5, borderRadius:"50%", background:"var(--accent)", marginTop:7, flexShrink:0 }}/>
                      <span style={{ fontSize:13, color:"#64748B", lineHeight:1.6 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </DashboardLayout>
      </RoleProtected>
    </ProtectedRoute>
  );
}
