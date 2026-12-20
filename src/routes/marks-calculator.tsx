import { createFileRoute } from "@tanstack/react-router";
import { Calculator } from "lucide-react";
import { MarksCalculator, type CalcSearch } from "@/components/marks-calculator/calculator";
import { SiteFooter } from "@/components/site-footer";
import { CATEGORIES, findCalcExam, type CalcExam } from "@/data/calculator-exams";
import { formatMarks } from "@/lib/marks";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/marks-calculator")({
  // Nothing chosen and step 1 stay out of the URL.
  validateSearch: (search: Record<string, unknown>): CalcSearch => {
    const out: CalcSearch = {};
    const scope = search["scope"];
    const state = search["state"];
    const exam = search["exam"];
    const step = search["step"];
    if (scope === "central" || scope === "state") out.scope = scope;
    if (typeof state === "string" && state) out.state = state;
    if (typeof exam === "string" && exam) out.exam = exam;
    if (step === "answers" || step === "result") out.step = step;
    return out;
  },
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "/marks-calculator",
      "Marks Calculator for Govt Exams | GovtIndiaExam",
      "Check your marks from the answer key for central and state government exams. Choose your exam and shift, mark your answers and see your score with negative marking.",
    ),
  component: MarksCalculatorPage,
});

const HOW = [
  {
    title: "Choose your exam",
    text: "Pick central or state, then the exam. Add your roll number, and your shift or booklet set if the exam has them.",
  },
  {
    title: "Mark your answers",
    text: "Tap the option you chose for each question, the same as on your answer sheet.",
  },
  {
    title: "See your marks",
    text: "Get your total with negative marking, and check every question against the answer key.",
  },
];

function negativeText(exam: CalcExam): string {
  return exam.negative === 0 ? "None" : `-${formatMarks(exam.negative)}`;
}

function Rules({ exam }: { exam: CalcExam }) {
  const facts = [
    { value: String(exam.questions), label: "questions" },
    { value: `+${formatMarks(exam.marksPerRight)}`, label: "per right answer" },
    { value: negativeText(exam), label: "per wrong answer" },
    { value: String(exam.questions * exam.marksPerRight), label: "total marks" },
  ];
  return (
    <section
      aria-labelledby="calc-rules"
      className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
    >
      <h2 id="calc-rules" className="text-lg font-bold tracking-tight text-foreground">
        {exam.title}: marking rules
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {facts.map((f) => (
          <li key={f.label} className="rounded-xl border border-border bg-background p-3">
            <p className="text-2xl font-bold text-primary">{f.value}</p>
            <p className="text-xs text-muted-foreground">{f.label}</p>
          </li>
        ))}
      </ul>
      {exam.qualifying && (
        <>
          <h3 className="mt-5 text-sm font-semibold text-foreground">Minimum marks to qualify</h3>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CATEGORIES.map((c) => {
              const p = exam.qualifying?.[c.id] ?? 0;
              return (
                <li key={c.id} className="rounded-xl border border-border bg-background p-3">
                  <p className="text-xs font-semibold text-muted-foreground">{c.label}</p>
                  <p className="text-sm font-bold text-foreground">
                    {formatMarks(p)}% ·{" "}
                    {formatMarks((exam.questions * exam.marksPerRight * p) / 100)} marks
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Sample pattern and answer key for now. Always confirm with the official notice.
      </p>
    </section>
  );
}

function MarksCalculatorPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const exam = search.exam ? findCalcExam(search.exam) : undefined;

  return (
    <>
      <main className="page-enter w-full flex-1 space-y-6 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 border-l-4 border-primary pl-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
            <Calculator className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Marks Calculator
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Check your marks from the answer key. Central and state exams. Free, no login.
            </p>
          </div>
        </div>

        <MarksCalculator
          search={search}
          onSearch={(next, push) =>
            void navigate({ to: ".", search: next, replace: !push, resetScroll: Boolean(push) })
          }
        />

        {exam && <Rules exam={exam} />}

        <section
          aria-labelledby="calc-how"
          className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
        >
          <h2 id="calc-how" className="text-lg font-bold tracking-tight text-foreground">
            How it works
          </h2>
          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            {HOW.map((h, i) => (
              <li key={h.title} className="rounded-xl border border-border bg-background p-4">
                <span className="flex size-7 items-center justify-center rounded-full bg-accent text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-sm font-bold text-foreground">{h.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{h.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
