import { ChevronLeft } from "lucide-react";
import { ExamSummary } from "@/components/marks-calculator/calculator";
import { Button } from "@/components/ui/button";
import type { CalcExam } from "@/data/calculator-exams";
import type { Draft } from "@/lib/calc-storage";
import { answerAt, answeredCount, BLANK, NOT_ATTEMPTED, withAnswer } from "@/lib/marks";
import { cn } from "@/lib/utils";

const BLOCK = 10;

export function AnswerSheet({
  exam,
  draft,
  setDraft,
  onBack,
  onCalculate,
}: {
  exam: CalcExam;
  draft: Draft;
  setDraft: (d: Draft) => void;
  onBack: () => void;
  onCalculate: () => void;
}) {
  const options = exam.skipOption ? ["A", "B", "C", "D", NOT_ATTEMPTED] : ["A", "B", "C", "D"];
  const filled = answeredCount(draft.answers);
  const blocks = Array.from({ length: Math.ceil(exam.questions / BLOCK) }, (_, b) => {
    const from = b * BLOCK;
    return { from, to: Math.min(from + BLOCK, exam.questions) };
  });

  function pick(index: number, option: string) {
    const next = answerAt(draft.answers, index) === option ? BLANK : option;
    setDraft({ ...draft, answers: withAnswer(draft.answers, index, next, exam.questions) });
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <ExamSummary exam={exam} draft={draft} />
          <div className="flex shrink-0 flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ChevronLeft /> Change
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={filled === 0}
              onClick={() => setDraft({ ...draft, answers: "" })}
            >
              Clear all
            </Button>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Mark the option you chose in the exam for each question.
          {exam.skipOption
            ? ` Choose ${NOT_ATTEMPTED} for a question you did not attempt.`
            : " Leave a question empty if you did not attempt it."}{" "}
          Tap a marked option again to remove it. Your answers stay saved on this device.
        </p>
        <nav aria-label="Jump to questions" className="mt-4 flex flex-wrap gap-1.5">
          {blocks.map((b) => (
            <button
              key={b.from}
              type="button"
              onClick={() =>
                document
                  .getElementById(`calc-block-${b.from}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {b.from + 1}-{b.to}
            </button>
          ))}
        </nav>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {blocks.map((b) => {
          const done = answeredCount(draft.answers.slice(b.from, b.to));
          return (
            <section
              key={b.from}
              id={`calc-block-${b.from}`}
              aria-label={`Questions ${b.from + 1} to ${b.to}`}
              className="rounded-2xl border border-border bg-card p-4 shadow-card"
            >
              <p className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>
                  Q {b.from + 1} to {b.to}
                </span>
                <span className={cn(done === b.to - b.from && "text-success")}>
                  {done}/{b.to - b.from}
                </span>
              </p>
              <ul className="mt-2 space-y-1.5">
                {Array.from({ length: b.to - b.from }, (_, k) => {
                  const i = b.from + k;
                  const current = answerAt(draft.answers, i);
                  return (
                    <li key={i} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center">
                      <span className="text-sm font-semibold text-muted-foreground">{i + 1}</span>
                      <span className="flex gap-1.5">
                        {options.map((o) => (
                          <button
                            key={o}
                            type="button"
                            aria-pressed={current === o}
                            aria-label={`Question ${i + 1} option ${o}`}
                            onClick={() => pick(i, o)}
                            className={cn(
                              "flex size-9 items-center justify-center rounded-full border text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                              current === o
                                ? o === NOT_ATTEMPTED
                                  ? "border-muted-foreground bg-muted-foreground text-primary-foreground"
                                  : "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary",
                            )}
                          >
                            {o}
                          </button>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="sticky bottom-3 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-card backdrop-blur-sm">
        <p className="min-w-0 text-sm text-muted-foreground" role="status">
          <span className="font-bold text-foreground">
            {filled} / {exam.questions}
          </span>{" "}
          marked
          {filled < exam.questions && (
            <span className="hidden sm:inline"> · empty questions count as not attempted</span>
          )}
        </p>
        <Button size="lg" disabled={filled === 0} onClick={onCalculate}>
          Calculate marks
        </Button>
      </div>
    </div>
  );
}
