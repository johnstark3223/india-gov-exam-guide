import { Check, ChevronRight, History, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { AnswerSheet } from "@/components/marks-calculator/answer-sheet";
import { ResultView } from "@/components/marks-calculator/result-view";
import { StateMap } from "@/components/state-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  answerKey,
  CATEGORIES,
  examsFor,
  findCalcExam,
  STATES,
  stateSlug,
  type CalcExam,
} from "@/data/calculator-exams";
import type { Scope } from "@/data/exams";
import {
  emptyDraft,
  useDraft,
  useResults,
  writeDraft,
  type Draft,
  type SavedResult,
} from "@/lib/calc-storage";
import { formatDate } from "@/lib/dates";
import { formatMarks, score } from "@/lib/marks";
import { cn } from "@/lib/utils";

export type CalcSearch = {
  scope?: Scope;
  state?: string;
  exam?: string;
  step?: "answers" | "result";
};

export const CHIP =
  "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const CHIP_ON = "border-primary bg-primary text-primary-foreground";
export const CHIP_OFF =
  "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary";

const STEPS = ["Your details", "Your answers", "Marks & review"];

function detailsDone(exam: CalcExam, draft: Draft): boolean {
  return (
    draft.roll.trim().length > 0 &&
    exam.shifts.some((s) => s.id === draft.shiftId) &&
    (exam.sets.length === 0 || exam.sets.includes(draft.set))
  );
}

export function Stepper({ step, steps = STEPS }: { step: number; steps?: string[] }) {
  return (
    <ol className="flex gap-2" aria-label="Steps">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "now" : "next";
        return (
          <li
            key={label}
            aria-current={state === "now" ? "step" : undefined}
            className={cn(
              "flex min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold",
              state === "now" ? "flex-1" : "sm:flex-1",
              state === "now" && "border-primary bg-accent text-primary",
              state === "done" && "border-border bg-card text-foreground",
              state === "next" && "border-border bg-card text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                state === "done" && "bg-success text-primary-foreground",
                state === "now" && "bg-primary text-primary-foreground",
                state === "next" && "bg-muted text-muted-foreground",
              )}
            >
              {state === "done" ? <Check className="size-3.5" /> : n}
            </span>
            <span className={cn("min-w-0 truncate", state !== "now" && "hidden sm:inline")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function ExamSummary({ exam, draft }: { exam: CalcExam; draft: Draft }) {
  const shift = exam.shifts.find((s) => s.id === draft.shiftId);
  const bits = [
    shift ? formatDate(shift.date) : null,
    shift && exam.shifts.length > 1 ? shift.name : null,
    draft.set ? `Set ${draft.set}` : null,
    `Roll ${draft.roll}`,
  ].filter(Boolean);
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
      <StateMap scope={exam.scope} state={exam.state} />
      <div className="min-w-0">
        <p className="truncate text-base font-bold text-foreground">{exam.title}</p>
        <p className="truncate text-sm text-muted-foreground">{bits.join(" · ")}</p>
      </div>
    </div>
  );
}

export function MarksCalculator({
  search,
  onSearch,
}: {
  search: CalcSearch;
  onSearch: (next: CalcSearch, push?: boolean) => void;
}) {
  const exam = search.exam ? (findCalcExam(search.exam) ?? null) : null;
  const scope: Scope | null = exam?.scope ?? search.scope ?? null;
  const stateName =
    exam?.scope === "state"
      ? exam.state
      : (STATES.find((s) => stateSlug(s) === search.state) ?? null);

  const [draft, setDraft] = useDraft(exam);
  const [results, saveResults] = useResults();

  const ready = exam && draft ? detailsDone(exam, draft) : false;
  const step = ready && search.step === "result" ? 3 : ready && search.step === "answers" ? 2 : 1;
  const base: CalcSearch = exam ? { exam: exam.id } : {};

  // A later step was opened from a link: wait until this device's saved entries are read.
  if (exam && !draft && search.step) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-10 text-sm text-muted-foreground shadow-card">
        <Loader2 className="size-4 animate-spin" /> Loading your answers
      </div>
    );
  }

  function calculate() {
    if (!exam || !draft) return;
    const s = score(draft.answers, answerKey(exam, draft.shiftId, draft.set), exam);
    const entry: SavedResult = {
      examId: exam.id,
      title: exam.title,
      draft,
      marks: s.marks,
      max: s.max,
      checkedOn: new Date().toISOString().slice(0, 10),
    };
    const rest = results.filter((r) => !(r.examId === exam.id && r.draft.roll === draft.roll));
    saveResults([entry, ...rest].slice(0, 10));
    onSearch({ ...base, step: "result" }, true);
  }

  function openResult(r: SavedResult) {
    if (exam && r.examId === exam.id) setDraft(r.draft);
    else writeDraft(r.examId, r.draft);
    onSearch({ exam: r.examId, step: "result" }, true);
  }

  return (
    <div className="space-y-4">
      <Stepper step={step} />
      {step === 1 && (
        <DetailsStep
          scope={scope}
          stateName={stateName}
          exam={exam}
          draft={draft}
          setDraft={setDraft}
          canContinue={ready}
          onPick={(next) => onSearch(next)}
          onContinue={() => onSearch({ ...base, step: "answers" }, true)}
          results={results}
          onOpenResult={openResult}
          onClearResults={() => saveResults([])}
        />
      )}
      {step === 2 && exam && draft && (
        <AnswerSheet
          exam={exam}
          draft={draft}
          setDraft={setDraft}
          onBack={() => onSearch(base, true)}
          onCalculate={calculate}
        />
      )}
      {step === 3 && exam && draft && (
        <ResultView
          exam={exam}
          draft={draft}
          setDraft={setDraft}
          onEdit={() => onSearch({ ...base, step: "answers" }, true)}
          onNew={() => {
            setDraft(emptyDraft(exam));
            onSearch(base, true);
          }}
        />
      )}
    </div>
  );
}

export function Field({ n, label, children }: { n: number; label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs text-primary">
          {n}
        </span>
        {label}
      </p>
      {children}
    </div>
  );
}

function DetailsStep({
  scope,
  stateName,
  exam,
  draft,
  setDraft,
  canContinue,
  onPick,
  onContinue,
  results,
  onOpenResult,
  onClearResults,
}: {
  scope: Scope | null;
  stateName: string | null;
  exam: CalcExam | null;
  draft: Draft | null;
  setDraft: (d: Draft) => void;
  canContinue: boolean;
  onPick: (next: CalcSearch) => void;
  onContinue: () => void;
  results: SavedResult[];
  onOpenResult: (r: SavedResult) => void;
  onClearResults: () => void;
}) {
  const exams = scope && (scope === "central" || stateName) ? examsFor(scope, stateName) : null;
  let n = 0;

  return (
    <div className="space-y-4">
      <section
        aria-label="Your details"
        className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
      >
        <Field n={++n} label="Is it a central or a state exam?">
          <div className="grid max-w-md grid-cols-2 gap-2">
            {(["central", "state"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={scope === s}
                onClick={() => onPick({ scope: s })}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  scope === s
                    ? "border-primary bg-accent text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary",
                )}
              >
                <span className="block text-sm font-bold">
                  {s === "central" ? "Central" : "State"}
                </span>
                <span className="block text-xs">
                  {s === "central" ? "SSC, Railway, Bank, UPSC" : "State boards and commissions"}
                </span>
              </button>
            ))}
          </div>
        </Field>

        {scope === "state" && (
          <Field n={++n} label="Which state?">
            <Select
              value={stateName ? stateSlug(stateName) : ""}
              onValueChange={(v) => onPick({ scope: "state", state: v })}
            >
              <SelectTrigger className="max-w-md bg-background" aria-label="State">
                <SelectValue placeholder="Choose a state" />
              </SelectTrigger>
              <SelectContent>
                {STATES.map((s) => (
                  <SelectItem key={s} value={stateSlug(s)}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}

        {exams && exams.length === 0 && (
          <p role="status" className="rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">
            No answer keys for {stateName} yet. Please check back soon.
          </p>
        )}

        {exams && exams.length > 0 && (
          <Field n={++n} label="Which exam?">
            <Select
              value={exam?.id ?? ""}
              onValueChange={(v) =>
                onPick(
                  scope === "state" && stateName
                    ? { scope, state: stateSlug(stateName), exam: v }
                    : { exam: v },
                )
              }
            >
              <SelectTrigger className="max-w-md bg-background" aria-label="Exam">
                <SelectValue placeholder="Choose an exam" />
              </SelectTrigger>
              <SelectContent>
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}

        {exam && draft && (
          <>
            <Field n={++n} label="Your roll number">
              <Label htmlFor="calc-roll" className="sr-only">
                Roll number
              </Label>
              <Input
                id="calc-roll"
                inputMode="numeric"
                autoComplete="off"
                placeholder="As printed on your admit card"
                value={draft.roll}
                onChange={(e) => setDraft({ ...draft, roll: e.target.value.slice(0, 20) })}
                className="max-w-md bg-background"
              />
            </Field>

            {exam.shifts.length > 1 && (
              <Field n={++n} label="Your exam shift">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {exam.shifts.map((s) => {
                    const on = draft.shiftId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setDraft({ ...draft, shiftId: s.id })}
                        className={cn(
                          "rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                          on
                            ? "border-primary bg-accent"
                            : "border-border bg-background hover:border-primary",
                        )}
                      >
                        <span className="block text-sm font-bold text-foreground">
                          {formatDate(s.date)} · {s.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">{s.time}</span>
                      </button>
                    );
                  })}
                </div>
              </Field>
            )}

            {exam.sets.length > 0 && (
              <Field n={++n} label="Your question booklet set">
                <div className="flex flex-wrap gap-2">
                  {exam.sets.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={draft.set === s}
                      onClick={() => setDraft({ ...draft, set: s })}
                      className={cn(CHIP, draft.set === s ? CHIP_ON : CHIP_OFF)}
                    >
                      Set {s}
                    </button>
                  ))}
                </div>
              </Field>
            )}

            {exam.qualifying && (
              <Field n={++n} label="Your category">
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={draft.category === c.id}
                      onClick={() => setDraft({ ...draft, category: c.id })}
                      className={cn(CHIP, draft.category === c.id ? CHIP_ON : CHIP_OFF)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </Field>
            )}

            <Button size="lg" disabled={!canContinue} onClick={onContinue}>
              Continue to answers <ChevronRight />
            </Button>
          </>
        )}
      </section>

      {results.length > 0 && (
        <section
          aria-labelledby="calc-history"
          className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2
              id="calc-history"
              className="flex items-center gap-2 text-base font-bold text-foreground"
            >
              <History className="size-4 text-primary" /> Previous results
            </h2>
            <Button variant="ghost" size="sm" onClick={onClearResults}>
              Clear list
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Saved on this device only.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <li key={`${r.examId}|${r.draft.roll}`}>
                <button
                  type="button"
                  onClick={() => onOpenResult(r)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {r.title}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      Roll {r.draft.roll} · checked {formatDate(r.checkedOn)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-primary">
                    {formatMarks(r.marks)} / {r.max}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
