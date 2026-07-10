export type Option = { value: string; title: string; desc: string };
export type Question = { key: string; title: string; desc: string; options: Option[] };
export type Answers = Record<string, string> & { name?: string; contact?: string; consent?: string };
export type ResultProfile = {
  key: string;
  title: string;
  segment: string;
  score: number;
  tags: string[];
  desc: string;
  priorities: string[];
  doctorQuestions: string[];
  nutrition: string[];
  productBridge: string;
  nextAction: string;
};

export const questions: Question[] = [
  { key: "stage", title: "ตอนนี้คุณอยู่ช่วงไหน?", desc: "เลือกสถานการณ์ที่ใกล้เคียงที่สุด", options: [
    { value: "pre", title: "กำลังเตรียมมีลูก", desc: "ยังไม่ได้เริ่มจริงจัง แต่อยากเตรียมร่างกาย" },
    { value: "try", title: "พยายามมีลูก 6–12 เดือน", desc: "เริ่มกังวลว่าควรตรวจอะไร" },
    { value: "ivf", title: "มีบุตรยาก / เตรียม IUI/IVF/ICSI", desc: "พยายามมาระยะหนึ่งหรือมีแผนพบแพทย์" },
    { value: "preg", title: "กำลังตั้งครรภ์", desc: "อยากดูแลโภชนาการและการฝากครรภ์" },
    { value: "post", title: "หลังคลอด / ให้นม", desc: "อยากดูแลน้ำนมและการฟื้นตัว" }
  ]},
  { key: "age", title: "ช่วงอายุของคุณ?", desc: "ใช้เพื่อประเมินความเร่งด่วนของ next step", options: [
    { value: "under30", title: "ต่ำกว่า 30", desc: "ยังมีเวลาวางแผน" },
    { value: "30_34", title: "30–34", desc: "เริ่มวางแผนเป็นระบบ" },
    { value: "35plus", title: "35+", desc: "ควร fast-track การเตรียมตัว" },
    { value: "male", title: "ฝ่ายชายกำลังช่วยวางแผน", desc: "โฟกัสสเปิร์มและ couple plan" }
  ]},
  { key: "concern", title: "สิ่งที่กังวลที่สุดคืออะไร?", desc: "เพื่อเลือก checklist และ content ที่ตรงที่สุด", options: [
    { value: "egg", title: "คุณภาพไข่ / รอบเดือน", desc: "อยากบำรุงไข่และเข้าใจ cycle" },
    { value: "sperm", title: "สเปิร์มฝ่ายชาย", desc: "อยากให้ฝ่ายชายช่วยตรวจ/ดูแล" },
    { value: "lining", title: "ผนังมดลูก / ใส่ตัวอ่อน", desc: "กำลังเตรียม IUI/IVF/ICSI" },
    { value: "protein", title: "กินโปรตีน/วิตามินพอไหม", desc: "อยากรู้ nutrition gap" }
  ]},
  { key: "treatment", title: "มีแผนพบแพทย์หรือรักษาไหม?", desc: "ใช้แยก intent สูง", options: [
    { value: "natural", title: "ยังลองธรรมชาติ", desc: "ต้องการ checklist เริ่มต้น" },
    { value: "doctor", title: "กำลังจะพบแพทย์", desc: "ต้องการคำถามเตรียมคุยหมอ" },
    { value: "ivfplan", title: "กำลังทำ IUI/IVF/ICSI", desc: "ต้องการ prep checklist" },
    { value: "pregnant", title: "ตั้งครรภ์แล้ว", desc: "ต้องการ nutrition navigator" }
  ]}
];

export const resultProfiles: Record<string, ResultProfile> = {
  pre: {
    key: "pre", title: "คุณอยู่กลุ่มเตรียมมีลูก", segment: "Preconception Prep", score: 66,
    tags: ["STAGE_PRECONCEPTION", "PRODUCT_INTEREST_PROTEIN"],
    desc: "เหมาะกับแผน 90 วันก่อนเริ่มจริงจัง: ตรวจสุขภาพ, โภชนาการ, คำถามคุยแพทย์ และการเตรียมคู่สมรส",
    priorities: ["วางแผนตรวจสุขภาพก่อนตั้งครรภ์", "เช็กโภชนาการและโปรตีนที่กินอยู่", "เตรียม checklist คำถามสำหรับแพทย์"],
    doctorQuestions: ["ควรตรวจเลือด/พาหะธาลัสซีเมียไหม?", "ยาหรือโรคประจำตัวมีผลต่อการตั้งครรภ์ไหม?", "ควรเสริมสารอาหารอะไรตามคำแนะนำแพทย์?"],
    nutrition: ["โปรตีนให้พอตามแผนอาหาร", "โฟกัสอาหารครบหมู่และน้ำหนักที่เหมาะสม", "ใช้ supplement เป็นตัวสนับสนุน ไม่ใช่การรักษา"],
    productBridge: "Preconception Nutrition Bundle / Ferty-Ferta + vitamin support แบบเตรียมความพร้อมด้านโภชนาการ",
    nextAction: "ส่ง Preconception Checklist + 90-day nutrition prep sequence"
  },
  trying: {
    key: "trying", title: "คุณอยู่กลุ่มพยายามมีลูก 6–12 เดือน", segment: "Trying 6–12 Months", score: 71,
    tags: ["STAGE_TRYING_6_12", "INTENT_MEDIUM", "PRODUCT_INTEREST_VITAMIN"],
    desc: "ควรเปลี่ยนจากลองเองแบบกระจัดกระจาย เป็นแผนเตรียมข้อมูลเพื่อพบแพทย์และดูแลทั้งคู่",
    priorities: ["บันทึกรอบเดือนและระยะเวลาที่พยายาม", "เตรียมข้อมูลฝ่ายหญิงและฝ่ายชาย", "เริ่ม doctor visit prep ถ้ายังไม่สำเร็จ"],
    doctorQuestions: ["ควรเริ่มตรวจอะไรเป็นอันดับแรก?", "ฝ่ายชายควรตรวจน้ำเชื้อไหม?", "มีสัญญาณ PCOS/endometriosis/thyroid หรือไม่?"],
    nutrition: ["ประเมิน protein/nutrition gap", "ดูแลน้ำหนักและพฤติกรรมเสี่ยง", "ใช้วิตามินตามแผนร่วมกับคำแนะนำแพทย์"],
    productBridge: "Doctor Visit Prep Pack + คู่มือโภชนาการ + bundle ตาม concern",
    nextAction: "ส่ง Doctor Visit Prep Pack และชวนคุยทีมงาน"
  },
  ivf: {
    key: "ivf", title: "คุณอยู่กลุ่มเตรียม IUI/IVF/ICSI", segment: "IVF/ICSI Prep", score: 78,
    tags: ["STAGE_IVF_ICSI", "CONCERN_UTERUS_LINING", "INTENT_HIGH_CLINIC_VISIT", "PRODUCT_INTEREST_PROTEIN"],
    desc: "นี่คือกลุ่ม high intent ต้องการ checklist ที่ชัด คำถามคุยแพทย์ และ nutrition plan ก่อนรอบรักษา",
    priorities: ["เตรียมคำถามคุยแพทย์ก่อนรอบรักษา", "เช็กแผนโภชนาการ/โปรตีน/การพักผ่อน", "ให้คู่สมรสมีส่วนร่วม โดยเฉพาะข้อมูลฝ่ายชาย"],
    doctorQuestions: ["รอบนี้เป้าหมายหลักคืออะไร: ไข่/สเปิร์ม/ผนังมดลูก?", "ควรเตรียมตัว 30 วันก่อนหัตถการอย่างไร?", "มีข้อห้ามเรื่องอาหารเสริม/ยาอะไรไหม?"],
    nutrition: ["โปรตีนตามแผนอาหารเพื่อเตรียมร่างกาย", "หลีกเลี่ยง claim ว่าช่วยเพิ่ม IVF success rate", "ให้แพทย์รับรู้ supplement ที่ใช้อยู่"],
    productBridge: "IVF/ICSI Prep Bundle + Protein Support + checklist คุยแพทย์",
    nextAction: "ส่ง IVF/ICSI 30-day checklist + high-intent consult offer"
  },

  pregnancy: {
    key: "pregnancy", title: "คุณอยู่กลุ่มกำลังตั้งครรภ์", segment: "Pregnancy Nutrition Navigator", score: 74,
    tags: ["STAGE_PREGNANCY", "PRODUCT_INTEREST_PROTEIN", "INTENT_PRENATAL_CARE"],
    desc: "เหมาะกับ checklist ฝากครรภ์ โภชนาการที่ควรถามแพทย์ อาการเตือน และการดูแลน้ำหนัก/โปรตีนอย่างปลอดภัย",
    priorities: ["ติดตามนัดฝากครรภ์และผลตรวจสำคัญ", "เช็กอาการเตือนที่ควรพบแพทย์ทันที", "วางแผนโภชนาการและโปรตีนตามคำแนะนำแพทย์"],
    doctorQuestions: ["ควรเสริมสารอาหารอะไร และควรเลี่ยงอะไร?", "น้ำหนักขึ้นตามเกณฑ์หรือไม่?", "อาการแบบไหนควรรีบมาพบแพทย์?"],
    nutrition: ["เน้นอาหารครบหมู่และโปรตีนที่เหมาะสม", "แจ้งแพทย์ทุกครั้งก่อนใช้อาหารเสริม", "หลีกเลี่ยง claim รักษาหรือป้องกันภาวะแทรกซ้อน"],
    productBridge: "Pregnancy Nutrition Support + checklist ฝากครรภ์แบบ claim-safe",
    nextAction: "ส่ง Pregnancy Checklist + prenatal nutrition navigator"
  },
  postpartum: {
    key: "postpartum", title: "คุณอยู่กลุ่มหลังคลอด / ให้นม", segment: "Postpartum & Milk", score: 69,
    tags: ["STAGE_POSTPARTUM", "CONCERN_MILK", "PRODUCT_INTEREST_PROTEIN"],
    desc: "เป้าหมายคือฟื้นตัว น้ำนม อารมณ์ และสัญญาณที่ต้องพบแพทย์ ไม่ควรโฟกัสแค่การขายสินค้า",
    priorities: ["เช็กแผล/น้ำคาวปลา/ไข้/อารมณ์หลังคลอด", "ติดตามน้ำนมและลูกกินพอไหม", "วางแผนโภชนาการแม่หลังคลอด"],
    doctorQuestions: ["อาการแบบไหนควรรีบพบแพทย์?", "ยาหรืออาหารเสริมอะไรปลอดภัยระหว่างให้นม?", "ควรติดตามน้ำหนัก/ผ้าอ้อมลูกอย่างไร?"],
    nutrition: ["โปรตีนและพลังงานสำหรับช่วงให้นม", "น้ำและอาหารครบหมู่", "หากมีอาการผิดปกติให้พบแพทย์ก่อน"],
    productBridge: "Milk & Recovery Tracker + postpartum nutrition support",
    nextAction: "ส่ง Milk & Recovery Tracker + postpartum nurture"
  },
  male: {
    key: "male", title: "คุณอยู่กลุ่มฝ่ายชาย / Couple Support", segment: "Male Fertility Starter", score: 70,
    tags: ["CONCERN_SPERM", "STAGE_COUPLE_PLANNING", "PRODUCT_INTEREST_VITAMIN"],
    desc: "อยากมีลูกไม่ควรให้ฝ่ายหญิงตรวจคนเดียว ระบบช่วยให้ฝ่ายชายมี checklist และคำถามที่ควรรู้",
    priorities: ["เตรียมคำถามเรื่อง semen analysis", "ช่วยคู่สมรสวางแผนโภชนาการ", "ลด stigma ว่าปัญหาอยู่ที่ฝ่ายหญิงเท่านั้น"],
    doctorQuestions: ["ควรตรวจน้ำเชื้อเมื่อไร?", "ผลตรวจน้ำเชื้อควรถามค่าอะไรบ้าง?", "พฤติกรรมอะไรควรปรับก่อนตรวจซ้ำ?"],
    nutrition: ["โภชนาการและพฤติกรรมทั่วไป", "หลีกเลี่ยงการ claim ว่าวิตามินรักษาสเปิร์ม", "ใช้ร่วมกับการประเมินจากแพทย์"],
    productBridge: "Male Starter Kit + Couple Bundle แบบสนับสนุนโภชนาการ",
    nextAction: "ส่ง Male Fertility Starter Kit และ couple checklist"
  }
};

export function evaluateAnswers(answers: Answers): ResultProfile {
  if (answers.stage === "post") return resultProfiles.postpartum;
  if (answers.stage === "preg" || answers.treatment === "pregnant") return resultProfiles.pregnancy;
  if (answers.age === "male" || answers.concern === "sperm") return resultProfiles.male;
  if (answers.stage === "ivf" || answers.treatment === "ivfplan" || answers.concern === "lining") return resultProfiles.ivf;
  if (answers.stage === "try" || answers.treatment === "doctor" || answers.age === "35plus") return resultProfiles.trying;
  return resultProfiles.pre;
}

export function buildNurture(result: ResultProfile) {
  return [
    `ส่งผลประเมิน: ${result.segment}`,
    `ส่ง Checklist: ${result.nextAction}`,
    "ส่งคอนเทนต์ครูก้อยที่ตรง stage",
    "ส่งคำถามเตรียมคุยแพทย์",
    "ส่ง nutrition bridge แบบ claim-safe",
    "ส่งรีวิวที่เกี่ยวข้องพร้อม disclaimer",
    "เสนอ bundle/consult ตาม tag"
  ];
}
