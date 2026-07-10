"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { evaluateAnswers, questions, ResultProfile } from "@/lib/quiz";

type ApiLead = {
  id: string;
  checklist_url?: string;
  id_ref?: string;
  created_at: string;
  name: string;
  contact: string;
  segment: string;
  score: number;
  tags: string[];
  result: ResultProfile;
};

type SubmitState = "idle" | "saving" | "success" | "error";

const defaultAnswers = {
  stage: "",
  age: "",
  concern: "",
  treatment: "",
};

function tagClass(index: number) {
  return index % 3 === 0 ? "badge blue" : index % 3 === 1 ? "badge green" : "badge orange";
}

export default function Home() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>(defaultAnswers);
  const [status, setStatus] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [lead, setLead] = useState<ApiLead | null>(null);
  const [idRef, setIdRef] = useState("");

  const resultPreview = useMemo(() => evaluateAnswers(answers), [answers]);
  const allAnswered = questions.every((question) => Boolean(answers[question.key]));
  const canSubmit = name.trim() && contact.trim() && consent && allAnswered && status !== "saving";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("id_ref") || params.get("ref") || "";
    setIdRef(ref);
  }, []);

  function setAnswer(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) {
      setStatus("error");
      setMessage("กรุณากรอกข้อมูลให้ครบและยินยอมก่อนส่งข้อมูล");
      return;
    }

    setStatus("saving");
    setMessage("");
    setLead(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          consent,
          source: "customer-form",
          note,
          id_ref: idRef,
          answers,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.ok) {
        throw new Error(json.message || json.error || "ส่งข้อมูลไม่สำเร็จ");
      }
      setLead(json.lead);
      setStatus("success");
      setMessage("ส่งข้อมูลสำเร็จ ทีมงาน BabyAndMom จะติดต่อกลับตามช่องทางที่คุณให้ไว้");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "ส่งข้อมูลไม่สำเร็จ โปรดลองใหม่");
    }
  }

  return (
    <main className="customer-shell">
      <section className="customer-hero">
        <div>
          <span className="eyebrow">BabyAndMom Fertility & Mom Readiness</span>
          <h1>เช็กความพร้อมก่อนมีลูก</h1>
          <p className="lead">
            กรอกแบบฟอร์มนี้เพื่อรับผลประเมินเบื้องต้นและ checklist ที่ตรงกับ stage ของคุณ
            ข้อมูลจะถูกบันทึกเข้า Supabase จริงผ่าน server-side API ไม่ใช่ mock
          </p>
          <div className="trust-row">
            <span>บันทึกเข้า Supabase</span>
            <span>ไม่เปิดเผย service key ฝั่ง browser</span>
            <span>Claim-safe wellness copy</span>
          </div>
          <p className="disclaimer">
            ข้อมูลนี้เพื่อการศึกษาและการเตรียมความพร้อม ไม่ใช่การวินิจฉัยหรือรักษา ใช้ร่วมกับคำแนะนำจากแพทย์เสมอ
          </p>
        </div>
        <div className="summary-card">
          <p className="muted">Preview Segment</p>
          <h2>{resultPreview.segment}</h2>
          <div className="score-pill">Readiness {resultPreview.score}/100</div>
          <div className="tag-list">
            {resultPreview.tags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}
          </div>
        </div>
      </section>

      <form className="real-form" onSubmit={submit}>
        <section className="form-panel">
          <div className="section-head">
            <span className="step-mark">1</span>
            <div>
              <h2>ข้อมูลติดต่อ</h2>
              <p>ใช้สำหรับส่งผลประเมินและให้ทีมงานติดต่อกลับ</p>
            </div>
          </div>
          <div className="input-grid">
            <label>
              ชื่อ / ชื่อเล่น
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="เช่น เมย์" required />
            </label>
            <label>
              LINE ID หรือเบอร์โทร
              <input value={contact} onChange={(event) => setContact(event.target.value)} placeholder="เช่น maybaby หรือ 08x-xxx-xxxx" required />
            </label>
          </div>
        </section>

        <section className="form-panel">
          <div className="section-head">
            <span className="step-mark">2</span>
            <div>
              <h2>สถานการณ์ของคุณ</h2>
              <p>เลือกคำตอบที่ใกล้เคียงที่สุดเพื่อให้ระบบจัด segment และ tag ให้ถูกต้อง</p>
            </div>
          </div>
          <div className="question-list">
            {questions.map((question) => (
              <fieldset className="question-block" key={question.key}>
                <legend>{question.title}</legend>
                <p>{question.desc}</p>
                <div className="radio-grid">
                  {question.options.map((option) => (
                    <label className={answers[question.key] === option.value ? "radio-card selected" : "radio-card"} key={option.value}>
                      <input
                        type="radio"
                        name={question.key}
                        value={option.value}
                        checked={answers[question.key] === option.value}
                        onChange={() => setAnswer(question.key, option.value)}
                        required
                      />
                      <span><b>{option.title}</b><small>{option.desc}</small></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </section>

        <section className="form-panel">
          <div className="section-head">
            <span className="step-mark">3</span>
            <div>
              <h2>รายละเอียดเพิ่มเติม</h2>
              <p> optional — บอกสิ่งที่อยากให้ทีมงานช่วยดูเพิ่ม</p>
            </div>
          </div>
          <label className="full-label">
            id_ref จากแคมเปญ / LINE OA
            <input value={idRef} onChange={(event) => setIdRef(event.target.value)} placeholder="เช่น preconception, pregnancy, infertility, postpartum" />
          </label>
          <label className="full-label">
            สิ่งที่อยากถาม / เป้าหมายตอนนี้
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="เช่น กำลังจะเริ่ม IVF เดือนหน้า อยากเตรียมโภชนาการและคำถามคุยแพทย์" rows={4} />
          </label>
          <label className="consent-line">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
            <span>ยินยอมให้ BabyAndMom เก็บข้อมูลนี้เพื่อส่งผลประเมิน checklist และติดต่อกลับตามช่องทางที่ให้ไว้</span>
          </label>
          <button className="submit-button" disabled={!canSubmit} type="submit">
            {status === "saving" ? "กำลังบันทึกเข้า Supabase..." : "ส่งข้อมูลและรับผลประเมิน"}
          </button>
          {message && <div className={status === "success" ? "notice success" : "notice error"}>{message}</div>}
        </section>
      </form>

      {lead && (
        <section className="result-panel">
          <div>
            <span className="eyebrow">บันทึกสำเร็จ #{lead.id.slice(0, 8)}</span>
            <h2>{lead.result.title}</h2>
            <p>{lead.result.desc}</p>
            {lead.checklist_url && <p className="checklist-download"><a href={lead.checklist_url} target="_blank" rel="noreferrer">ดาวน์โหลด PDF Checklist ของคุณ</a></p>}
            <div className="tag-list">
              {lead.tags.map((tag, idx) => <span className={tagClass(idx)} key={tag}>{tag}</span>)}
            </div>
          </div>
          <div className="result-grid">
            <Info title="สิ่งที่ควรโฟกัส" items={lead.result.priorities} />
            <Info title="คำถามเตรียมคุยแพทย์" items={lead.result.doctorQuestions} />
            <Info title="Nutrition Focus" items={lead.result.nutrition} />
            <article className="info-card"><h3>Product Bridge</h3><p>{lead.result.productBridge}</p></article>
          </div>
        </section>
      )}
    </main>
  );
}

function Info({ title, items }: { title: string; items: string[] }) {
  return <article className="info-card"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></article>;
}
