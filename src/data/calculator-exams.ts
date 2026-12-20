// Sample data only: exam patterns are approximate and answer keys are made up.
// Replace with real patterns and official keys when a data source is connected.
import type { Scope } from "@/data/exams";

export type Category = "general" | "ews" | "obc" | "sc" | "st";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "general", label: "General" },
  { id: "ews", label: "EWS" },
  { id: "obc", label: "OBC" },
  { id: "sc", label: "SC" },
  { id: "st", label: "ST" },
];

export type Shift = { id: string; date: string; name: string; time: string };

export type CalcExam = {
  id: string;
  title: string;
  org: string;
  scope: Scope;
  /** "All India" for central exams, the state name otherwise. */
  state: string;
  questions: number;
  marksPerRight: number;
  /** Marks taken away per wrong answer; 0 when there is no negative marking. */
  negative: number;
  /** True when the OMR has a fifth "not attempted" bubble. */
  skipOption: boolean;
  /** Always at least one; the shift question is asked only when there are several. */
  shifts: Shift[];
  /** Booklet sets; empty when every candidate gets the same booklet. */
  sets: string[];
  /** Minimum percentage by category; left out when the exam has no fixed qualifying mark. */
  qualifying?: Record<Category, number>;
  /** Date the answer key was released. */
  keyDate: string;
};

export const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export function stateSlug(state: string): string {
  return state
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");
}

const SETS = ["A", "B", "C", "D"];
const TIMES = ["9:00 AM to 11:00 AM", "2:00 PM to 4:00 PM"];

/** One shift per entry in `dates`; repeat a date for a second shift on the same day. */
function shifts(dates: string[]): Shift[] {
  const seen = new Map<string, number>();
  return dates.map((date, i) => {
    const nth = seen.get(date) ?? 0;
    seen.set(date, nth + 1);
    return {
      id: `s${i + 1}`,
      date,
      name: dates.length > 1 ? `Shift ${i + 1}` : "Single shift",
      time: TIMES[nth % TIMES.length] ?? "",
    };
  });
}

function pct(general: number, ews: number, obc: number, sc: number, st: number) {
  return { general, ews, obc, sc, st };
}

export const CALC_EXAMS: CalcExam[] = [
  {
    id: "ssc-cgl-tier-1",
    title: "SSC CGL Tier 1",
    org: "Staff Selection Commission",
    scope: "central",
    state: "All India",
    questions: 100,
    marksPerRight: 2,
    negative: 0.5,
    skipOption: false,
    shifts: shifts(["2026-12-08", "2026-12-08", "2026-12-09", "2026-12-09"]),
    sets: [],
    qualifying: pct(30, 25, 25, 20, 20),
    keyDate: "2026-12-16",
  },
  {
    id: "rrb-ntpc-cbt-1",
    title: "RRB NTPC CBT 1",
    org: "Railway Recruitment Board",
    scope: "central",
    state: "All India",
    questions: 100,
    marksPerRight: 1,
    negative: 1 / 3,
    skipOption: false,
    shifts: shifts(["2026-12-10", "2026-12-10", "2026-12-11"]),
    sets: [],
    qualifying: pct(40, 40, 30, 30, 25),
    keyDate: "2026-12-17",
  },
  {
    id: "ibps-clerk-prelims",
    title: "IBPS Clerk Prelims",
    org: "Institute of Banking Personnel Selection",
    scope: "central",
    state: "All India",
    questions: 100,
    marksPerRight: 1,
    negative: 0.25,
    skipOption: false,
    shifts: shifts(["2026-12-05", "2026-12-05", "2026-12-06", "2026-12-06"]),
    sets: [],
    keyDate: "2026-12-14",
  },
  {
    id: "upsc-cse-prelims-gs1",
    title: "UPSC Civil Services Prelims (GS Paper 1)",
    org: "Union Public Service Commission",
    scope: "central",
    state: "All India",
    questions: 100,
    marksPerRight: 2,
    negative: 2 / 3,
    skipOption: false,
    shifts: shifts(["2026-12-06"]),
    sets: SETS,
    keyDate: "2026-12-15",
  },
  {
    id: "ctet-paper-1",
    title: "CTET Paper 1",
    org: "Central Board of Secondary Education",
    scope: "central",
    state: "All India",
    questions: 150,
    marksPerRight: 1,
    negative: 0,
    skipOption: false,
    shifts: shifts(["2026-12-13"]),
    sets: SETS,
    qualifying: pct(60, 60, 55, 55, 55),
    keyDate: "2026-12-19",
  },
  {
    id: "ssc-gd-constable",
    title: "SSC GD Constable",
    org: "Staff Selection Commission",
    scope: "central",
    state: "All India",
    questions: 80,
    marksPerRight: 2,
    negative: 0.25,
    skipOption: false,
    shifts: shifts(["2026-12-02", "2026-12-02", "2026-12-03"]),
    sets: [],
    qualifying: pct(30, 25, 25, 20, 20),
    keyDate: "2026-12-12",
  },
  {
    id: "rajasthan-cet-12th",
    title: "Rajasthan CET (12th Level)",
    org: "Rajasthan Staff Selection Board",
    scope: "state",
    state: "Rajasthan",
    questions: 120,
    marksPerRight: 2,
    negative: 2 / 3,
    skipOption: true,
    shifts: shifts(["2026-12-01", "2026-12-01", "2026-12-02", "2026-12-02"]),
    sets: [],
    qualifying: pct(40, 40, 40, 35, 35),
    keyDate: "2026-12-18",
  },
  {
    id: "rajasthan-patwari",
    title: "Rajasthan Patwari",
    org: "Rajasthan Staff Selection Board",
    scope: "state",
    state: "Rajasthan",
    questions: 150,
    marksPerRight: 2,
    negative: 2 / 3,
    skipOption: true,
    shifts: shifts(["2026-12-07", "2026-12-07"]),
    sets: [],
    keyDate: "2026-12-17",
  },
  {
    id: "up-police-constable",
    title: "UP Police Constable",
    org: "UP Police Recruitment & Promotion Board",
    scope: "state",
    state: "Uttar Pradesh",
    questions: 150,
    marksPerRight: 2,
    negative: 0.5,
    skipOption: false,
    shifts: shifts(["2026-12-04", "2026-12-04", "2026-12-05", "2026-12-05"]),
    sets: [],
    keyDate: "2026-12-15",
  },
  {
    id: "upsssc-pet",
    title: "UPSSSC PET",
    org: "UP Subordinate Services Selection Commission",
    scope: "state",
    state: "Uttar Pradesh",
    questions: 100,
    marksPerRight: 1,
    negative: 0.25,
    skipOption: false,
    shifts: shifts(["2026-12-12", "2026-12-12"]),
    sets: [],
    keyDate: "2026-12-19",
  },
  {
    id: "bpsc-tre",
    title: "Bihar BPSC TRE",
    org: "Bihar Public Service Commission",
    scope: "state",
    state: "Bihar",
    questions: 150,
    marksPerRight: 1,
    negative: 0,
    skipOption: false,
    shifts: shifts(["2026-12-06"]),
    sets: SETS,
    qualifying: pct(40, 40, 36.5, 32, 32),
    keyDate: "2026-12-16",
  },
  {
    id: "bihar-police-constable",
    title: "Bihar Police Constable",
    org: "Central Selection Board of Constable, Bihar",
    scope: "state",
    state: "Bihar",
    questions: 100,
    marksPerRight: 1,
    negative: 0,
    skipOption: false,
    shifts: shifts(["2026-12-09", "2026-12-09"]),
    sets: [],
    qualifying: pct(30, 30, 30, 30, 30),
    keyDate: "2026-12-18",
  },
  {
    id: "mppsc-prelims-gs",
    title: "MPPSC State Service Prelims (GS)",
    org: "Madhya Pradesh Public Service Commission",
    scope: "state",
    state: "Madhya Pradesh",
    questions: 100,
    marksPerRight: 2,
    negative: 0,
    skipOption: false,
    shifts: shifts(["2026-12-13"]),
    sets: SETS,
    keyDate: "2026-12-19",
  },
  {
    id: "mp-police-constable",
    title: "MP Police Constable",
    org: "MP Employees Selection Board",
    scope: "state",
    state: "Madhya Pradesh",
    questions: 100,
    marksPerRight: 1,
    negative: 0,
    skipOption: false,
    shifts: shifts(["2026-12-03", "2026-12-03", "2026-12-04"]),
    sets: [],
    keyDate: "2026-12-14",
  },
  {
    id: "mpsc-rajyaseva-prelims",
    title: "MPSC Rajyaseva Prelims (GS)",
    org: "Maharashtra Public Service Commission",
    scope: "state",
    state: "Maharashtra",
    questions: 100,
    marksPerRight: 2,
    negative: 0.5,
    skipOption: false,
    shifts: shifts(["2026-12-06"]),
    sets: SETS,
    keyDate: "2026-12-15",
  },
  {
    id: "hssc-cet-group-c",
    title: "Haryana CET (Group C)",
    org: "Haryana Staff Selection Commission",
    scope: "state",
    state: "Haryana",
    questions: 100,
    marksPerRight: 1,
    negative: 0.25,
    skipOption: true,
    shifts: shifts(["2026-12-05", "2026-12-05"]),
    sets: [],
    qualifying: pct(50, 50, 40, 40, 40),
    keyDate: "2026-12-16",
  },
  {
    id: "gpsc-class-1-2-prelims",
    title: "GPSC Class 1 & 2 Prelims (GS)",
    org: "Gujarat Public Service Commission",
    scope: "state",
    state: "Gujarat",
    questions: 200,
    marksPerRight: 1,
    negative: 0.3,
    skipOption: false,
    shifts: shifts(["2026-12-13"]),
    sets: SETS,
    keyDate: "2026-12-19",
  },
];

export function findCalcExam(id: string): CalcExam | undefined {
  return CALC_EXAMS.find((e) => e.id === id);
}

export function examsFor(scope: Scope, state: string | null): CalcExam[] {
  return CALC_EXAMS.filter(
    (e) => e.scope === scope && (scope === "central" || e.state === state),
  );
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Made-up key, the same every time for one exam, shift and set. One letter per question. */
export function answerKey(exam: CalcExam, shiftId: string, set: string): string {
  let key = "";
  for (let i = 0; i < exam.questions; i++) {
    key += "ABCD"[hash(`${exam.id}|${shiftId}|${set}|${i}`) % 4] ?? "A";
  }
  return key;
}
