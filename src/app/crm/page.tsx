"use client";

import { useEffect, useMemo, useState } from "react";

type Lead = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  source?: string;
  segment: string;
  score: number;
  tags: string[];
  id_ref?: string;
  checklist_url?: string;
  ticket_code?: string;
  checklist_delivery_status?: string;
  line_user_id?: string;
  result?: {
    title?: string;
    desc?: string;
    priorities?: string[];
    nextAction?: string;
    productBridge?: string;
  };
};

function tagClass(index: number) {
  return index % 3 === 0 ? "badge blue" : index % 3 === 1 ? "badge green" : "badge orange";
}

export default function CrmPage() {
  const [token, setToken] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = leads.find((lead) => lead.id === selectedId) || leads[0];
  const highIntent = useMemo(() => leads.filter((lead) => lead.tags?.some((tag) => tag.includes("HIGH") || tag.includes("IVF"))).length, [leads]);

  async function loadLeads(nextToken = token) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/leads", {
        headers: nextToken ? { Authorization: `Bearer ${nextToken}` } : undefined,
      });
      const json = await response.json();
      if (!response.ok || !json.ok) throw new Error(json.message || json.error || "โหลดข้อมูลไม่สำเร็จ");
      setLeads(json.leads || []);
      if (json.leads?.[0]?.id) setSelectedId(json.leads[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const urlToken = query.get("token") || "";
    if (urlToken) setToken(urlToken);
    loadLeads(urlToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="crm-shell">
      <section className="crm-hero-panel">
        <div>
          <span className="eyebrow">BabyAndMom CRM</span>
          <h1>Lead Dashboard</h1>
          <p className="lead">ดู lead จริงที่บันทึกจากฟอร์มลูกค้าใน Supabase พร้อม segment, score, tags และ next action</p>
        </div>
        <div className="crm-auth-box">
          <label>
            Admin token ถ้าตั้งค่าไว้
            <input value={token} onChange={(event) => setToken(event.target.value)} placeholder="ใส่ ADMIN_API_TOKEN" type="password" />
          </label>
          <button className="submit-button" disabled={loading} onClick={() => loadLeads()}>{loading ? "กำลังโหลด..." : "Refresh Leads"}</button>
          {error && <div className="notice error">{error}</div>}
        </div>
      </section>

      <section className="crm-metrics">
        <Metric label="Total leads" value={String(leads.length)} />
        <Metric label="High intent" value={String(highIntent)} />
        <Metric label="Latest segment" value={leads[0]?.segment || "-"} />
        <Metric label="Data source" value="Supabase" />
      </section>

      <section className="crm-workspace">
        <div className="lead-list-panel">
          <div className="section-head compact"><span className="step-mark">1</span><div><h2>Latest Leads</h2><p>รายการล่าสุดจาก readiness_leads</p></div></div>
          {loading && <p className="muted">กำลังโหลดข้อมูล...</p>}
          {!loading && leads.length === 0 && !error && <p className="muted">ยังไม่มี lead ใน Supabase</p>}
          <div className="lead-list">
            {leads.map((lead) => (
              <button className={lead.id === selected?.id ? "crm-lead-card selected" : "crm-lead-card"} key={lead.id} onClick={() => setSelectedId(lead.id)}>
                <b>{lead.name}</b>
                <span>{lead.contact}</span>
                <small>{lead.segment} • score {lead.score}</small>
                <small>{new Date(lead.created_at).toLocaleString("th-TH")}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="lead-detail-panel">
          {selected ? (
            <>
              <span className="eyebrow">#{selected.id.slice(0, 8)}</span>
              <h2>{selected.name}</h2>
              <p className="lead small-lead">{selected.contact} • {selected.segment} • score {selected.score}</p>
              {selected.ticket_code && <div className="ticket-box"><span>Ticket Code</span><strong>{selected.ticket_code}</strong><p>Status: {selected.checklist_delivery_status || "pending"}{selected.line_user_id ? ` • LINE bound` : ""}</p></div>}
              {selected.checklist_url && <p className="checklist-download"><a href={selected.checklist_url} target="_blank" rel="noreferrer">เปิด PDF Checklist ({selected.id_ref || "auto"})</a></p>}
              <div className="tag-list">{selected.tags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}</div>
              <div className="result-grid crm-result-grid">
                <article className="info-card"><h3>Result</h3><p>{selected.result?.title || selected.segment}</p><p className="muted">{selected.result?.desc || "-"}</p></article>
                <article className="info-card"><h3>Next Action</h3><p>{selected.result?.nextAction || "ทีมงานติดต่อกลับและส่ง checklist ที่ตรง segment"}</p></article>
                <article className="info-card"><h3>Priorities</h3><ul>{(selected.result?.priorities || []).map((item) => <li key={item}>{item}</li>)}</ul></article>
                <article className="info-card"><h3>Product Bridge</h3><p>{selected.result?.productBridge || "-"}</p></article>
              </div>
            </>
          ) : (
            <p className="muted">เลือก lead เพื่อดูรายละเอียด</p>
          )}
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <article className="metric-card"><b>{value}</b><span>{label}</span></article>;
}
