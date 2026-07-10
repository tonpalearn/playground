"use client";

import { useMemo, useState } from "react";
import { buildNurture, evaluateAnswers, questions, ResultProfile } from "@/lib/quiz";

type Screen = "landing" | "quiz" | "result" | "line" | "crm";
type ApiLead = { id: string; created_at: string; name: string; contact: string; segment: string; score: number; tags: string[]; result?: ResultProfile; source?: string };

function tagClass(index: number) {
  return index % 3 === 0 ? "badge blue" : index % 3 === 1 ? "badge green" : "badge orange";
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState("คุณเมย์");
  const [contact, setContact] = useState("maybaby");
  const [consent, setConsent] = useState(true);
  const [apiLead, setApiLead] = useState<ApiLead | null>(null);
  const [apiMode, setApiMode] = useState("demo");
  const [saving, setSaving] = useState(false);
  const [adminLeads, setAdminLeads] = useState<ApiLead[]>([]);

  const result = useMemo(() => evaluateAnswers(answers), [answers]);
  const progress = Math.round(((step + 1) / questions.length) * 100);
  const q = questions[step];
  const activeTags = apiLead?.tags || result.tags;
  const displayLeads = apiLead
    ? [apiLead, ...adminLeads.filter((lead) => lead.id !== apiLead.id)]
    : adminLeads;

  function go(next: Screen) {
    setScreen(next);
    if (next === "crm") loadAdminLeads();
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function start() {
    setStep(0);
    setScreen("quiz");
  }

  function choose(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function submitLead() {
    setSaving(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, consent, source: "readiness-app", answers }),
      });
      const json = await response.json();
      if (!response.ok || !json.ok) throw new Error(json.error || "submit failed");
      setApiLead(json.lead);
      setApiMode(json.mode);
      setScreen("result");
    } catch (error) {
      console.error(error);
      alert("ส่งข้อมูลไม่สำเร็จ โปรดลองใหม่");
    } finally {
      setSaving(false);
    }
  }

  async function loadAdminLeads() {
    const response = await fetch("/api/admin/leads");
    const json = await response.json();
    if (json.ok) {
      setAdminLeads(json.leads || []);
      setApiMode(json.mode);
    }
  }

  function next() {
    if (!answers[q.key]) {
      alert("เลือกคำตอบก่อนนะครับ");
      return;
    }
    if (step < questions.length - 1) setStep(step + 1);
    else submitLead();
  }

  const lineMessages = [
    `สวัสดีค่ะ ${name} ผลประเมินของคุณคือ ${result.segment}`,
    `Checklist ที่เหมาะกับคุณ: ${result.nextAction}`,
    "ข้อมูลนี้เพื่อการศึกษา ใช้ร่วมกับคำแนะนำจากแพทย์นะคะ",
    `ทีมงานสามารถแนะนำ nutrition support ที่เกี่ยวข้องกับ stage นี้ได้ค่ะ`,
  ];

  return (
    <main className="app-shell">
      <nav className="topbar">
        <button className="brand" onClick={() => go("landing")}><span className="logo">🫶</span><span>BabyAndMom Readiness OS</span></button>
        <div className="nav-actions">
          <button onClick={() => go("landing")}>Landing</button>
          <button onClick={start}>Quiz</button>
          <button onClick={() => go("crm")}>CRM</button>
        </div>
      </nav>

      <aside className="state-panel">
        <h3>Review State</h3>
        <p><b>Screen:</b> {screen}</p>
        <p><b>Mode:</b> {apiMode === "supabase" ? "Supabase connected" : "Demo mode"}</p>
        <p><b>Segment:</b> {result.segment}</p>
        <div className="tag-list">{activeTags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}</div>
      </aside>

      {screen === "landing" && (
        <section className="hero screen-card">
          <div>
            <span className="eyebrow">Free Quiz • LINE Capture • Claim-safe Nutrition Bridge</span>
            <h1>เช็กความพร้อม<br/>ก่อนมีลูก</h1>
            <p className="lead">ตอบ 4 คำถามเพื่อรู้ stage, priorities, คำถามเตรียมคุยหมอ และ nutrition focus ที่เกี่ยวข้องกับเป้าหมายของคุณ</p>
            <div className="cta-row">
              <button className="primary" onClick={start}>เริ่มเช็กฟรี →</button>
              <button className="secondary" onClick={() => go("crm")}>ดู CRM หลังบ้าน</button>
            </div>
            <p className="disclaimer">ข้อมูลเพื่อการศึกษา ไม่ใช่การวินิจฉัยหรือรักษา ใช้ร่วมกับการดูแลจากแพทย์</p>
          </div>
          <div className="phone">
            <div className="notch" />
            <div className="phone-body">
              <b>BabyAndMom Quiz</b>
              <div className="mini-progress"><span /></div>
              <div className="phone-card">
                <strong>ตอนนี้คุณอยู่ช่วงไหน?</strong>
                <p>พยายามมีลูก / IVF / ตั้งครรภ์ / หลังคลอด</p>
                <button className="primary small" onClick={start}>ตอบต่อ</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {screen === "quiz" && (
        <section className="screen-card quiz-card">
          <div className="progress"><span style={{ width: `${progress}%` }} /></div>
          <p className="muted">ข้อ {step + 1} / {questions.length}</p>
          <h2>{q.title}</h2>
          <p className="lead small-lead">{q.desc}</p>
          <div className="options">
            {q.options.map((option) => (
              <button
                className={answers[q.key] === option.value ? "option selected" : "option"}
                key={option.value}
                onClick={() => choose(q.key, option.value)}
              >
                <strong>{option.title}</strong><span>{option.desc}</span>
              </button>
            ))}
          </div>
          {step === questions.length - 1 && (
            <div className="contact-box">
              <label>ชื่อเล่น<input value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>LINE ID / เบอร์โทร<input value={contact} onChange={(e) => setContact(e.target.value)} /></label>
              <label className="consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> ยินยอมให้ส่งผลประเมินและ checklist ทางช่องทางติดต่อ</label>
            </div>
          )}
          <div className="cta-row between">
            <button className="secondary" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← ย้อนกลับ</button>
            <button className="primary" disabled={saving || (step === questions.length - 1 && !consent)} onClick={next}>{saving ? "กำลังส่ง..." : step === questions.length - 1 ? "ดูผลประเมิน →" : "ถัดไป →"}</button>
          </div>
        </section>
      )}

      {screen === "result" && (
        <section className="screen-card result-screen">
          <div className="result-top">
            <div className="score-ring"><b>{result.score}</b></div>
            <div>
              <span className="eyebrow">{result.segment}</span>
              <h1>{result.title}</h1>
              <p className="lead">{result.desc}</p>
              <div className="tag-list">{activeTags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}</div>
              <button className="primary" onClick={() => go("line")}>Preview LINE Follow-up →</button>
            </div>
          </div>
          <div className="result-grid">
            <Info title="Top Priorities" items={result.priorities} />
            <Info title="คำถามที่ควรถามแพทย์" items={result.doctorQuestions} />
            <Info title="Nutrition Focus" items={result.nutrition} />
            <article className="info-card"><h3>Product Bridge</h3><p>{result.productBridge}</p><p className="disclaimer">ไม่สัญญาผลลัพธ์ด้านการตั้งครรภ์ ใช้คำว่า “สนับสนุนโภชนาการ / เตรียมความพร้อม”</p></article>
          </div>
        </section>
      )}

      {screen === "line" && (
        <section className="screen-card line-preview">
          <h1>LINE Follow-up Preview</h1>
          <div className="chat">
            {lineMessages.map((message, idx) => <div className={idx === 2 ? "bubble me" : "bubble"} key={message}>{message}</div>)}
          </div>
          <button className="primary" onClick={() => go("crm")}>ดู CRM หลังบ้าน →</button>
        </section>
      )}

      {screen === "crm" && (
        <section className="screen-card crm-screen">
          <div className="crm-sidebar"><h2>BabyAndMom CRM</h2><p>Lead capture → tags → next action</p><button onClick={loadAdminLeads}>Refresh leads</button></div>
          <div className="crm-main">
            <div className="kpis"><Kpi label="Quiz Starts" value="124"/><Kpi label="Completed" value="81"/><Kpi label="LINE Captured" value={String(adminLeads.length || 1)}/><Kpi label="High Intent" value="17"/></div>
            <h2>Latest Leads</h2>
            {(displayLeads.length ? displayLeads : [{ id: "current", created_at: new Date().toISOString(), name, contact, segment: result.segment, score: result.score, tags: activeTags }]).map((lead) => (
              <article className="lead-row" key={lead.id}>
                <div><b>{lead.name}</b><p>{lead.contact} • {lead.segment} • score {lead.score}</p><div className="tag-list">{lead.tags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}</div></div>
              </article>
            ))}
            <h2>7-Day Nurture Plan</h2>
            <div className="timeline">{buildNurture(result).map((item, idx) => <div className="day" key={item}><b>Day {idx}</b><span>{item}</span></div>)}</div>
          </div>
        </section>
      )}
    </main>
  );
}

function Info({ title, items }: { title: string; items: string[] }) {
  return <article className="info-card"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></article>;
}

function Kpi({ label, value }: { label: string; value: string }) {
  return <div className="kpi"><b>{value}</b><span>{label}</span></div>;
}
