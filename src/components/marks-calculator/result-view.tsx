import { CircleCheck, CircleX, Info, Pencil, RotateCcw } from "lucide-react";
import { useState } from "react";
import { CHIP, CHIP_OFF, CHIP_ON, ExamSummary } from "@/components/marks-calculator/calculator";
import { Button } from "@/components/ui/button";
import { answerKey, CATEGORIES, type CalcExam } from "@/data/calculator-exams";
import type { Draft } from "@/lib/calc-storage";
import { formatDate } from "@/lib/dates";
import {
  answerAt,
  BLANK,
  formatMarks,
  outcomeOf,
  qualify,
  score,
  type Outcome,
} from "@/lib/marks";
import { cn } from "@/lib/utils";

type Filter = "all" | Outcome;

const BOX: Record<Outcome, string> = {
  right: "border-success/30 bg-success-soft text-success",
  wrong: "border-destructive/30 bg-destructive/10 text-destructive",
  skipped: "border-border bg-muted text-muted-foreground",
};

export function ResultView({
  exam,
  draft,
  setDraft,
  onEdit,
  onNew,
}: {
  exam: CalcExam;
  draft: Draft;
  setDraft: (d: Draft) => void;
  onEdit: () => void;
  onNew: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const key = answerKey(exam, draft.shiftId, draft.set);
  const s = score(draft.answers, key, exam);
  const needed = exam.qualifying?.[draft.category];
  const q = needed === undefined ? null : qualify(s.marks, s.max, needed);
  const categoryLabel = CATEGORIES.find((c) => c.id === draft.category)?.label ?? "";

  const rows = Array.from(key, (correct, i) => {
    const yours = answerAt(draft.answers, i);
    return { n: i + 1, yours, correct, outcome: outcomeOf(yours, correct) };
  });
  const shown = filter === "all" ? rows : rows.filter((r) => r.outcome === filter);

  const tiles = [
    {
      label: "Right",
      count: s.right,
      marks: `+${formatMarks(s.right * exam.marksPerRight)}`,
      tone: "text-success",
    },
    {
      label: "Wrong",
      count: s.wrong,
      marks: exam.negative === 0 ? "0" : `-${formatMarks(s.wrong * exam.negative)}`,
      tone: "text-destructive",
    },
    { label: "Not attempted", count: s.skipped, marks: "0", tone: "text-muted-foreground" },
  ];
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: rows.length },
    { id: "right", label: "Right", count: s.right },
    { id: "wrong", label: "Wrong", count: s.wrong },
    { id: "skipped", label: "Not attempted", count: s.skipped },
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <ExamSummary exam={exam} draft={draft} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil /> Edit answers
            </Button>
            <Button variant="ghost" size="sm" onClick={onNew}>
              <RotateCcw /> Start again
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="hero-surface rounded-2xl border border-border p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your marks</p>
            <p className="mt-1 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              <span data-testid="calc-marks">{formatMarks(s.marks)}</span>
              <span className="text-xl font-semibold text-muted-foreground"> / {s.max}</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{formatMarks(s.percent)}%</p>
            {q && needed !== undefined ? (
              <p
                role="status"
                className={cn(
                  "mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded-xl px-3 py-2 text-sm font-semibold",
                  q.qualified
                    ? "bg-success-soft text-success"
                    : "bg-destructive/10 text-destructive",
                )}
              >
                {q.qualified ? (
                  <CircleCheck className="mt-0.5 size-4" />
                ) : (
                  <CircleX className="mt-0.5 size-4" />
                )}
                <span>
                  {q.qualified ? "Qualified" : "Not qualified"}
                  <span className="block text-xs font-medium">
                    {categoryLabel} needs {formatMarks(needed)}% = {formatMarks(q.needed)} marks.{" "}
                    {q.qualified
                      ? `${formatMarks(q.gap)} above.`
                      : `${formatMarks(-q.gap)} short.`}
                  </span>
                </span>
              </p>
            ) : (
              <p className="mt-4 rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
                This exam has no fixed qualifying mark. The cut-off comes with the result.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <ul className="grid grid-cols-3 gap-2">
              {tiles.map((t) => (
                <li key={t.label} className="rounded-xl border border-border bg-background p-3">
                  <p className={cn("text-2xl font-bold", t.tone)}>{t.count}</p>
                  <p className="text-xs font-semibold text-foreground">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{t.marks} marks</p>
                </li>
              ))}
            </ul>
            {exam.qualifying && (
              <div>
                <p className="text-sm font-semibold text-foreground">Your category</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={draft.category === c.id}
                      onClick={() => setDraft({ ...draft, category: c.id })}
                      className={cn(CHIP, draft.category === c.id ? CHIP_ON : CHIP_OFF)}
                    >
                      {c.label} · {formatMarks(exam.qualifying?.[c.id] ?? 0)}%
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-xl bg-warning-soft px-3 py-2 text-xs text-warning">
              <Info className="mt-0.5 size-3.5" />
              Based on the provisional answer key of {formatDate(exam.keyDate)}. Marks can change
              when the final key is released.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="calc-review"
        className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
      >
        <h2 id="calc-review" className="text-lg font-bold tracking-tight text-foreground">
          All {exam.questions} questions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Each box shows the question number, your answer and the correct answer.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(CHIP, filter === f.id ? CHIP_ON : CHIP_OFF)}
            >
              {f.label} · {f.count}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No questions here.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
            {shown.map((r) => (
              <li
                key={r.n}
                className={cn("rounded-lg border px-2.5 py-1.5 text-sm", BOX[r.outcome])}
              >
                <span className="block text-xs font-semibold opacity-80">Q {r.n}</span>
                <span className="font-bold">
                  {r.yours === BLANK ? "–" : r.yours} → {r.correct}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
