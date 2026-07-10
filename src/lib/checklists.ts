export type ChecklistId = "preconception" | "pregnancy" | "infertility" | "postpartum";

export type Checklist = {
  id: ChecklistId;
  title: string;
  segment: string;
  pdfPath: string;
  description: string;
  bullets: string[];
};

export const checklists: Record<ChecklistId, Checklist> = {
  preconception: {
    id: "preconception",
    title: "Checklist เตรียมมีลูก 90 วัน",
    segment: "Preconception Prep",
    pdfPath: "/checklists/preconception.pdf",
    description: "สำหรับคนที่อยากเตรียมร่างกายก่อนเริ่มพยายามมีลูกอย่างเป็นระบบ",
    bullets: ["ตรวจสุขภาพก่อนตั้งครรภ์", "วางแผนโภชนาการและโปรตีน", "เตรียมคำถามคุยแพทย์", "ชวนคู่สมรสเข้าร่วมแผน"]
  },
  pregnancy: {
    id: "pregnancy",
    title: "Checklist กำลังตั้งครรภ์",
    segment: "Pregnancy Nutrition Navigator",
    pdfPath: "/checklists/pregnancy.pdf",
    description: "สำหรับคุณแม่ตั้งครรภ์ที่ต้องการดูแลโภชนาการ อาการเตือน และคำถามฝากครรภ์",
    bullets: ["ติดตามนัดฝากครรภ์", "เช็กอาการเตือนที่ควรพบแพทย์", "วางแผนอาหารและโปรตีน", "ตรวจสอบ supplement กับแพทย์"]
  },
  infertility: {
    id: "infertility",
    title: "Checklist มีบุตรยาก / IVF / ICSI",
    segment: "Infertility & IVF Prep",
    pdfPath: "/checklists/infertility.pdf",
    description: "สำหรับคนที่พยายามมีลูกมาระยะหนึ่ง หรือกำลังเตรียม IUI/IVF/ICSI",
    bullets: ["เตรียมข้อมูลรอบเดือนและระยะเวลาที่พยายาม", "เตรียมคำถามเรื่องไข่ สเปิร์ม ผนังมดลูก", "ให้ฝ่ายชายตรวจร่วมด้วย", "แจ้งแพทย์เรื่องอาหารเสริมที่ใช้อยู่"]
  },
  postpartum: {
    id: "postpartum",
    title: "Checklist หลังคลอด / ให้นม",
    segment: "Postpartum & Milk",
    pdfPath: "/checklists/postpartum.pdf",
    description: "สำหรับคุณแม่หลังคลอดที่อยากดูแลการฟื้นตัว น้ำนม โภชนาการ และสัญญาณเตือน",
    bullets: ["เช็กแผล น้ำคาวปลา ไข้ และอารมณ์", "ติดตามน้ำนมและการกินของลูก", "วางแผนโปรตีนและพลังงาน", "รู้สัญญาณที่ควรพบแพทย์ทันที"]
  }
};

export function checklistUrl(baseUrl: string | undefined, id: ChecklistId) {
  const base = (baseUrl || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return `${base}${checklists[id].pdfPath}`;
}

export function checklistIdForResultKey(key: string): ChecklistId {
  if (key === "pregnancy") return "pregnancy";
  if (key === "postpartum") return "postpartum";
  if (key === "ivf" || key === "trying" || key === "male") return "infertility";
  return "preconception";
}

export function normalizeChecklistId(value: string | null | undefined): ChecklistId | null {
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (["pre", "preconception", "prepare", "เตรียมมีลูก"].includes(lower)) return "preconception";
  if (["preg", "pregnancy", "pregnant", "ตั้งครรภ์"].includes(lower)) return "pregnancy";
  if (["infertility", "ivf", "icsi", "iui", "trying", "มีบุตรยาก"].includes(lower)) return "infertility";
  if (["post", "postpartum", "milk", "หลังคลอด"].includes(lower)) return "postpartum";
  return null;
}
