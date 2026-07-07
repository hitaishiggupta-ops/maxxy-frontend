"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { getFaqs } from "@/services/websiteService";

function AccordionItem({ faq, isOpen, onToggle }) {
  return (
    <div style={{
      border: "1px solid #F1F5F9",
      borderRadius: 16,
      marginBottom: 12,
      overflow: "hidden",
      boxShadow: isOpen ? "0 8px 24px rgba(16,24,40,0.06)" : "0 2px 8px rgba(16,24,40,0.03)",
      transition: "box-shadow 0.2s",
    }}>
      <button
        onClick={onToggle}
        style={{
          width: "100%", display: "flex", justifyContent: "space-between",
          alignItems: "center", padding: "22px 24px",
          background: isOpen ? "#FAFAFA" : "#fff",
          border: "none", cursor: "pointer", textAlign: "left",
          transition: "background 0.2s",
        }}
      >
        <span style={{ fontSize: 17, fontWeight: 700, color: "var(--navy)", lineHeight: 1.4, paddingRight: 16 }}>
          {faq.question}
        </span>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: isOpen ? "var(--accent)" : "#F1F5F9",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.25s",
        }}>
          <ChevronDown size={16} color={isOpen ? "#fff" : "#94A3B8"}
            style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.25s" }} />
        </div>
      </button>

      {isOpen && (
        <div style={{ padding: "0 24px 22px", background: "#FAFAFA" }}>
          <div style={{ height: 1, background: "#F1F5F9", marginBottom: 16 }} />
          <p style={{ color: "#64748B", lineHeight: 1.85, margin: 0, fontSize: 15 }}>
            {faq.answer}
          </p>
        </div>
      )}
    </div>
  );
}

export default function FAQSection() {
  const [faqs, setFaqs] = useState([]);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    getFaqs().then(res => setFaqs(res.data.data || [])).catch(console.log);
  }, []);

  return (
    <section id="faq" style={{ padding: "120px 8%", background: "#fff" }}>
      <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 70, alignItems: "start", maxWidth: 1400, margin: "0 auto" }}>

        {/* LEFT */}
        <div style={{ position: "sticky", top: 100 }}>
          <div style={{ display: "inline-block", color: "var(--accent)", fontWeight: 700, fontSize: 13, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 16 }}>
            FAQ
          </div>
          <h2 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.2, color: "var(--navy)", letterSpacing: "-1px", margin: "0 0 20px" }}>
            Questions,<br />answered.
          </h2>
          <p style={{ color: "#64748B", lineHeight: 1.85, fontSize: 16, margin: "0 0 36px" }}>
            Find everything you need to know about booking rides, payments, safety and driver verification on Maxxxy.
          </p>

          <div style={{ background: "var(--navy)", borderRadius: 20, padding: "28px 30px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", width: 150, height: 150, borderRadius: "50%", background: "rgba(206,106,108,0.1)", bottom: -40, right: -40 }} />
            <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, margin: "0 0 10px" }}>Still need help?</h3>
            <p style={{ color: "#94A3B8", lineHeight: 1.7, margin: "0 0 20px", fontSize: 14 }}>
              Our support team is ready to assist you with any ride, account or payment query.
            </p>
            <a href="/#contact" style={{ display: "inline-block", background: "var(--accent)", color: "#fff", textDecoration: "none", padding: "11px 22px", borderRadius: 10, fontSize: 14, fontWeight: 700 }}>
              Contact Support
            </a>
          </div>
        </div>

        {/* RIGHT */}
        <div>
          {faqs.map((faq) => (
            <AccordionItem
              key={faq.id}
              faq={faq}
              isOpen={openId === faq.id}
              onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
