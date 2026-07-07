"use client";

import { useEffect, useState, useRef } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import { getProfile, updateProfile, uploadProfileImage } from "@/services/userService";
import { User, Mail, Phone, Calendar, Users, Camera, CheckCircle, XCircle, Edit3 } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState({ name:"", email:"", phone:"", gender:"", dob:"", profile_image:"" });
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview]     = useState(null);
  const [toast, setToast]         = useState(null);
  const [focused, setFocused]     = useState(null);
  const fileRef                   = useRef();

  const formatDate = (date) => {
  if (!date) return "";

  const d = new Date(date);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      const d   = res.data.data;
      setProfile({
  ...d,
  dob: formatDate(d.dob)
});
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  const handleChange = (e) =>
    setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      await updateProfile(profile);
      showToast("success", "Profile updated successfully");
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to update profile");
    } finally { setSaving(false); }
  };

  const handleImageUpload = async () => {
    if (!selectedFile) { showToast("error", "Please select an image first"); return; }
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("image", selectedFile);
      await uploadProfileImage(fd);
      showToast("success", "Profile photo updated!");
      setSelectedFile(null);
      fetchProfile();
    } catch (err) {
      showToast("error", err.response?.data?.message || "Upload failed");
    } finally { setUploading(false); }
  };

  const inputStyle = (name) => ({
    width: "100%", padding: "13px 14px 13px 44px",
    border: `1.5px solid ${focused === name ? "var(--navy)" : "#E2E8F0"}`,
    borderRadius: 12, fontSize: 15, outline: "none",
    boxSizing: "border-box", fontFamily: "inherit",
    color: "#0F172A", background: "#fff",
    transition: "border-color 0.2s",
  });

  const labelStyle = {
    display: "block", fontSize: 13,
    fontWeight: 600, color: "#374151", marginBottom: 8,
  };

  const imgSrc = preview
    || (profile.profile_image ? `http://localhost:5000/${profile.profile_image}` : null);

  const initials = profile.name
    ? profile.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2)
    : "?";

  if (loading) return (
    <ProtectedRoute><DashboardLayout>
      <div className="form-card">
        {[0,1,2,3].map(i => <div key={i} className="skeleton-row" style={{ marginBottom:12 }}/>)}
      </div>
    </DashboardLayout></ProtectedRoute>
  );

  return (
    <ProtectedRoute>
      <DashboardLayout>

        {/* Toast */}
        {toast && (
          <div style={{ position:"fixed", top:24, right:24, zIndex:999, background: toast.type==="success"?"#F0FDF4":"#FFF1EE", border:`1px solid ${toast.type==="success"?"#BBF7D0":"#FECACA"}`, color: toast.type==="success"?"#15803D":"#DC2626", padding:"14px 20px", borderRadius:12, fontSize:14, fontWeight:600, display:"flex", alignItems:"center", gap:10, boxShadow:"0 8px 24px rgba(0,0,0,0.1)" }}>
            {toast.type==="success" ? <CheckCircle size={18}/> : <XCircle size={18}/>}
            {toast.msg}
          </div>
        )}

        <div className="page-header">
          <div>
            <div className="page-title">My Profile</div>
            <div className="page-subtitle">Manage your personal information</div>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"300px 1fr", gap:24, alignItems:"start" }}>

          {/* ── LEFT: Avatar card ── */}
          <div style={{ background:"#fff", borderRadius:20, padding:"32px 24px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)", textAlign:"center" }}>

            {/* Avatar */}
            <div
              style={{ position:"relative", display:"inline-block", marginBottom:16, cursor:"pointer" }}
              onClick={() => fileRef.current.click()}
            >
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt="Profile"
                  style={{ width:110, height:110, borderRadius:"50%", objectFit:"cover", border:"4px solid var(--accent-light)", display:"block" }}
                />
              ) : (
                <div style={{ width:110, height:110, borderRadius:"50%", background:"var(--navy)", display:"flex", alignItems:"center", justifyContent:"center", border:"4px solid var(--accent-light)" }}>
                  <span style={{ fontSize:36, fontWeight:800, color:"#fff" }}>{initials}</span>
                </div>
              )}

              {/* Camera overlay */}
              <div style={{ position:"absolute", bottom:4, right:4, width:32, height:32, borderRadius:"50%", background:"var(--accent)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 2px 8px rgba(0,0,0,0.2)" }}>
                <Camera size={15} color="#fff"/>
              </div>
            </div>

            <h2 style={{ margin:"0 0 4px", fontSize:20, fontWeight:800, color:"var(--navy)" }}>{profile.name || "—"}</h2>
            <p style={{ margin:"0 0 20px", fontSize:14, color:"#64748B" }}>{profile.email}</p>

            {/* Hidden file input */}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFileChange}/>

            {/* Upload section */}
            {selectedFile ? (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                <div style={{ background:"#F8FAFC", borderRadius:10, padding:"10px 14px", fontSize:13, color:"#64748B", border:"1px solid #E2E8F0", textAlign:"left", wordBreak:"break-word" }}>
                  📎 {selectedFile.name}
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  <button onClick={() => { setSelectedFile(null); setPreview(null); }}
                    style={{ padding:"10px", background:"#F1F5F9", border:"none", borderRadius:10, fontSize:13, fontWeight:600, color:"#64748B", cursor:"pointer" }}>
                    Cancel
                  </button>
                  <button onClick={handleImageUpload} disabled={uploading}
                    style={{ padding:"10px", background: uploading?"#94A3B8":"var(--accent)", border:"none", borderRadius:10, fontSize:13, fontWeight:700, color:"#fff", cursor: uploading?"not-allowed":"pointer" }}>
                    {uploading ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current.click()}
                style={{ width:"100%", padding:"12px", background:"var(--accent-light)", color:"var(--accent)", border:"1.5px dashed var(--accent)", borderRadius:12, fontSize:14, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}
              >
                <Camera size={16}/> Change Photo
              </button>
            )}

            {/* Profile completeness */}
            <div style={{ marginTop:24, background:"#F8FAFC", borderRadius:14, padding:"16px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <span style={{ fontSize:12, fontWeight:600, color:"#64748B" }}>Profile complete</span>
                <span style={{ fontSize:12, fontWeight:700, color:"var(--navy)" }}>
                  {Math.round(
                    [profile.name, profile.email, profile.phone, profile.gender, profile.dob, profile.profile_image]
                      .filter(Boolean).length / 6 * 100
                  )}%
                </span>
              </div>
              <div style={{ height:6, background:"#E2E8F0", borderRadius:999, overflow:"hidden" }}>
                <div style={{
                  height:"100%", borderRadius:999,
                  background:"var(--accent)",
                  width:`${Math.round([profile.name, profile.email, profile.phone, profile.gender, profile.dob, profile.profile_image].filter(Boolean).length / 6 * 100)}%`,
                  transition:"width 0.4s ease",
                }}/>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Form ── */}
          <div style={{ background:"#fff", borderRadius:20, padding:"32px", border:"1px solid #F1F5F9", boxShadow:"0 4px 24px rgba(16,24,40,0.04)" }}>

            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24 }}>
              <Edit3 size={18} color="var(--accent)"/>
              <h3 style={{ margin:0, fontSize:17, fontWeight:700, color:"var(--navy)" }}>Personal Information</h3>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

              {/* Name */}
              <div>
                <label style={labelStyle}>Full Name</label>
                <div style={{ position:"relative" }}>
                  <User size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                  <input type="text" name="name" value={profile.name} onChange={handleChange}
                    onFocus={() => setFocused("name")} onBlur={() => setFocused(null)}
                    placeholder="Your full name" style={inputStyle("name")}/>
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={labelStyle}>Email Address</label>
                <div style={{ position:"relative" }}>
                  <Mail size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                  <input type="email" name="email" value={profile.email} onChange={handleChange}
                    onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
                    placeholder="you@example.com" style={inputStyle("email")}/>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label style={labelStyle}>Phone Number</label>
                <div style={{ position:"relative" }}>
                  <Phone size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                  <input type="text" name="phone" value={profile.phone} onChange={handleChange}
                    onFocus={() => setFocused("phone")} onBlur={() => setFocused(null)}
                    placeholder="+91 00000 00000" style={inputStyle("phone")}/>
                </div>
              </div>

              {/* Gender */}
              <div>
                <label style={labelStyle}>Gender</label>
                <div style={{ position:"relative" }}>
                  <Users size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                  <select name="gender" value={profile.gender} onChange={handleChange}
                    onFocus={() => setFocused("gender")} onBlur={() => setFocused(null)}
                    style={{ ...inputStyle("gender"), appearance:"none" }}>
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>

              {/* DOB */}
              <div>
                <label style={labelStyle}>Date of Birth</label>
                <div style={{ position:"relative" }}>
                  <Calendar size={16} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#94A3B8" }}/>
                  <input
    type="date"
    name="dob"
    value={formatDate(profile.dob)} onChange={handleChange}
                    onFocus={() => setFocused("dob")} onBlur={() => setFocused(null)}
                    style={inputStyle("dob")}/>
                </div>
              </div>

            </div>

            <div style={{ height:1, background:"#F1F5F9", margin:"28px 0" }}/>

            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <button
                onClick={handleUpdate}
                disabled={saving}
                style={{ padding:"14px 32px", background: saving?"#94A3B8":"var(--navy)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor: saving?"not-allowed":"pointer", boxShadow: !saving?"0 4px 14px rgba(27,48,73,0.25)":"none" }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}