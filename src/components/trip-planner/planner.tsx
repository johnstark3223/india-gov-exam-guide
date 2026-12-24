import { useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Loader2, LocateFixed, MapPin } from "lucide-react";
import { useState } from "react";
import { CHIP, CHIP_OFF, CHIP_ON, Field, Stepper } from "@/components/marks-calculator/calculator";
import { PlanDetails, PLANS, type PlanId } from "@/components/trip-planner/plans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { examsFor, findCalcExam, STATES } from "@/data/calculator-exams";
import { CITIES } from "@/data/trip-data";
import { useToday } from "@/hooks/use-today";
import { formatDate } from "@/lib/dates";
import { toMinutes } from "@/lib/trip";
import { EMPTY_TRIP, useTripDraft, type PaperTimes, type TripDraft } from "@/lib/trip-storage";
import { cn } from "@/lib/utils";

export type TripSearch = { step?: "pickup" | "plans"; plan?: PlanId; stay?: "before" };

const STEPS = ["Your exam", "Pickup point", "Your plan"];
const CARD = "space-y-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6";
const TILE =
  "rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const TILE_ON = "border-primary bg-accent text-primary";
const TILE_OFF = "border-border bg-background text-muted-foreground hover:border-primary";

export function examTitle(d: TripDraft): string {
  return d.examId === "other" ? d.examName.trim() : (findCalcExam(d.examId)?.title ?? "");
}

/** Reporting, start and end are all given and in that order. */
function timesOk(p: PaperTimes): boolean {
  const [r, s, e] = [toMinutes(p.report), toMinutes(p.start), toMinutes(p.end)];
  return r !== null && s !== null && e !== null && r <= s && s < e;
}

function examDone(d: TripDraft): boolean {
  return (
    examTitle(d).length > 0 &&
    d.date.length === 10 &&
    timesOk(d.p1) &&
    (d.papers === 1 ||
      (timesOk(d.p2) && (toMinutes(d.p2.report) ?? 0) >= (toMinutes(d.p1.end) ?? 0))) &&
    d.examCity.length > 0
  );
}

function pickupDone(d: TripDraft): boolean {
  return d.pickupCity.length > 0 && d.pickupAddress.trim().length > 0;
}

export function TripPlanner({
  search,
  onSearch,
}: {
  search: TripSearch;
  onSearch: (next: TripSearch, push?: boolean) => void;
}) {
  const [draft, setDraft] = useTripDraft();

  if (!draft) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-10 text-sm text-muted-foreground shadow-card">
        <Loader2 className="size-4 animate-spin" /> Loading your trip
      </div>
    );
  }

  const examOk = examDone(draft);
  const pickupOk = examOk && pickupDone(draft);
  const step = pickupOk && search.step === "plans" ? 3 : examOk && search.step ? 2 : 1;
  const set = (patch: Partial<TripDraft>) => setDraft({ ...draft, ...patch });

  return (
    <div className="space-y-4">
      <Stepper step={step} steps={STEPS} />
      {step === 1 && (
        <ExamStep
          draft={draft}
          set={set}
          canContinue={examOk}
          onContinue={() => onSearch({ step: "pickup" }, true)}
        />
      )}
      {step === 2 && (
        <PickupStep
          draft={draft}
          set={set}
          canContinue={pickupOk}
          onBack={() => onSearch({}, true)}
          onContinue={() => onSearch({ step: "plans" }, true)}
        />
      )}
      {step === 3 && (
        <PlanStep
          draft={draft}
          set={set}
          search={search}
          onSearch={onSearch}
          onNew={() => {
            setDraft(EMPTY_TRIP);
            onSearch({}, true);
          }}
        />
      )}
    </div>
  );
}

function TimeInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="bg-background" />
    </label>
  );
}

function PaperFields({
  title,
  value,
  onChange,
}: {
  title: string;
  value: PaperTimes;
  onChange: (p: PaperTimes) => void;
}) {
  return (
    <fieldset className="rounded-xl border border-border bg-background p-4">
      <legend className="px-1 text-sm font-bold text-foreground">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        <TimeInput label="Reporting time" value={value.report} onChange={(report) => onChange({ ...value, report })} />
        <TimeInput label="Exam starts" value={value.start} onChange={(start) => onChange({ ...value, start })} />
        <TimeInput label="Exam ends" value={value.end} onChange={(end) => onChange({ ...value, end })} />
      </div>
    </fieldset>
  );
}

function CitySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="max-w-md bg-background" aria-label={label}>
        <SelectValue placeholder="Choose a city" />
      </SelectTrigger>
      <SelectContent>
        {CITIES.map((c) => (
          <SelectItem key={c.name} value={c.name}>
            {c.name}, {c.state}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ExamStep({
  draft,
  set,
  canContinue,
  onContinue,
}: {
  draft: TripDraft;
  set: (patch: Partial<TripDraft>) => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const today = useToday();
  const thisYear = today?.getFullYear();
  const years = thisYear ? [thisYear, thisYear + 1, thisYear + 2].map(String) : [];
  const scope = draft.scope;
  const exams =
    scope === "central" ? examsFor("central", null) : scope && draft.state ? examsFor("state", draft.state) : null;
  const timesGiven = (p: PaperTimes) => Boolean(p.report && p.start && p.end);
  const timesWrong =
    (timesGiven(draft.p1) && !timesOk(draft.p1)) ||
    (draft.papers === 2 &&
      timesGiven(draft.p2) &&
      (!timesOk(draft.p2) || (toMinutes(draft.p2.report) ?? 0) < (toMinutes(draft.p1.end) ?? 0)));
  let n = 0;

  return (
    <section aria-label="Your exam" className={CARD}>
      <Field n={++n} label="Is it a central or a state exam?">
        <div className="grid max-w-md grid-cols-2 gap-2">
          {(["central", "state"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={scope === s}
              onClick={() => set({ scope: s, state: "", examId: "", examName: "" })}
              className={cn(TILE, scope === s ? TILE_ON : TILE_OFF)}
            >
              <span className="block text-sm font-bold">{s === "central" ? "Central" : "State"}</span>
              <span className="block text-xs">
                {s === "central" ? "SSC, Railway, Bank, UPSC" : "State boards and commissions"}
              </span>
            </button>
          ))}
        </div>
      </Field>

      {scope === "state" && (
        <Field n={++n} label="Which state?">
          <Select value={draft.state} onValueChange={(state) => set({ state, examId: "", examName: "" })}>
            <SelectTrigger className="max-w-md bg-background" aria-label="State">
              <SelectValue placeholder="Choose a state" />
            </SelectTrigger>
            <SelectContent>
              {STATES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}

      {exams && (
        <Field n={++n} label="Which exam?">
          <Select value={draft.examId} onValueChange={(examId) => set({ examId, examName: "" })}>
            <SelectTrigger className="max-w-md bg-background" aria-label="Exam">
              <SelectValue placeholder="Choose an exam" />
            </SelectTrigger>
            <SelectContent>
              {exams.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.title}
                </SelectItem>
              ))}
              <SelectItem value="other">My exam is not in this list</SelectItem>
            </SelectContent>
          </Select>
          {draft.examId === "other" && (
            <Input
              aria-label="Exam name"
              placeholder="Type the exam name"
              value={draft.examName}
              onChange={(e) => set({ examName: e.target.value.slice(0, 80) })}
              className="max-w-md bg-background"
            />
          )}
        </Field>
      )}

      {examTitle(draft) && (
        <>
          <Field n={++n} label="Exam year and date">
            <div className="grid max-w-md grid-cols-2 gap-2">
              <Select
                value={draft.year}
                onValueChange={(year) => set({ year, date: draft.date.startsWith(year) ? draft.date : "" })}
              >
                <SelectTrigger className="bg-background" aria-label="Exam year">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="date"
                aria-label="Exam date"
                value={draft.date}
                {...(draft.year ? { min: `${draft.year}-01-01`, max: `${draft.year}-12-31` } : {})}
                onChange={(e) =>
                  set({ date: e.target.value, year: e.target.value.slice(0, 4) || draft.year })
                }
                className="bg-background"
              />
            </div>
          </Field>

          <Field n={++n} label="How many papers on that day?">
            <div className="flex flex-wrap gap-2">
              {([1, 2] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={draft.papers === p}
                  onClick={() => set({ papers: p })}
                  className={cn(CHIP, draft.papers === p ? CHIP_ON : CHIP_OFF)}
                >
                  {p === 1 ? "One paper" : "Two papers"}
                </button>
              ))}
            </div>
          </Field>

          <Field n={++n} label="Timings on your admit card">
            <div className="grid gap-3 lg:grid-cols-2">
              <PaperFields
                title={draft.papers === 2 ? "Paper 1" : "Paper"}
                value={draft.p1}
                onChange={(p1) => set({ p1 })}
              />
              {draft.papers === 2 && (
                <PaperFields title="Paper 2" value={draft.p2} onChange={(p2) => set({ p2 })} />
              )}
            </div>
            {timesWrong && (
              <p role="alert" className="text-sm font-medium text-destructive">
                Check the timings: reporting comes first, then start, then end. Paper 2 comes after
                Paper 1.
              </p>
            )}
          </Field>

          <Field n={++n} label="Exam city">
            <CitySelect label="Exam city" value={draft.examCity} onChange={(examCity) => set({ examCity })} />
          </Field>

          <Field n={++n} label="Exam centre name and address (optional)">
            <Input
              aria-label="Exam centre address"
              placeholder="As printed on your admit card"
              value={draft.centre}
              onChange={(e) => set({ centre: e.target.value.slice(0, 160) })}
              className="max-w-2xl bg-background"
            />
          </Field>

          <Button size="lg" disabled={!canContinue} onClick={onContinue}>
            Continue to pickup point <ChevronRight />
          </Button>
        </>
      )}
    </section>
  );
}

function PickupStep({
  draft,
  set,
  canContinue,
  onBack,
  onContinue,
}: {
  draft: TripDraft;
  set: (patch: Partial<TripDraft>) => void;
  canContinue: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [geoState, setGeoState] = useState<"idle" | "finding" | "failed">("idle");

  function locate() {
    if (!("geolocation" in navigator)) return setGeoState("failed");
    setGeoState("finding");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set({ geo: { lat: pos.coords.latitude, lng: pos.coords.longitude } });
        setGeoState("idle");
      },
      () => setGeoState("failed"),
      { timeout: 10000 },
    );
  }

  return (
    <section aria-label="Pickup point" className={CARD}>
      <p className="text-sm text-muted-foreground">
        Where do you start from? This is where your trip begins and ends.
      </p>
      <Field n={1} label="Your city">
        <CitySelect label="Pickup city" value={draft.pickupCity} onChange={(pickupCity) => set({ pickupCity })} />
      </Field>
      <Field n={2} label="Pickup address or landmark">
        <Input
          aria-label="Pickup address"
          placeholder="House, PG or hostel name, street, landmark"
          value={draft.pickupAddress}
          onChange={(e) => set({ pickupAddress: e.target.value.slice(0, 160) })}
          className="max-w-2xl bg-background"
        />
      </Field>
      <Field n={3} label="PIN code (optional)">
        <Input
          aria-label="PIN code"
          inputMode="numeric"
          placeholder="6 digits"
          value={draft.pin}
          onChange={(e) => set({ pin: e.target.value.replace(/\D/g, "").slice(0, 6) })}
          className="max-w-40 bg-background"
        />
      </Field>
      <Field n={4} label="Pin your exact spot (optional)">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={locate} disabled={geoState === "finding"}>
            {geoState === "finding" ? <Loader2 className="animate-spin" /> : <LocateFixed />}
            Use my current location
          </Button>
          {draft.geo && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
              <MapPin className="size-4" /> Pinned: {draft.geo.lat.toFixed(4)}, {draft.geo.lng.toFixed(4)}
              <button type="button" onClick={() => set({ geo: null })} className="ml-1 underline underline-offset-2">
                Remove
              </button>
            </span>
          )}
        </div>
        {geoState === "failed" && (
          <p role="alert" className="text-sm font-medium text-destructive">
            We could not read your location. Allow location access, or just use the address above.
          </p>
        )}
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="lg" onClick={onBack}>
          <ChevronLeft /> Exam details
        </Button>
        <Button size="lg" disabled={!canContinue} onClick={onContinue}>
          See my plans <ChevronRight />
        </Button>
      </div>
    </section>
  );
}

function PlanStep({
  draft,
  set,
  search,
  onSearch,
  onNew,
}: {
  draft: TripDraft;
  set: (patch: Partial<TripDraft>) => void;
  search: TripSearch;
  onSearch: (next: TripSearch, push?: boolean) => void;
  onNew: () => void;
}) {
  const navigate = useNavigate();
  const last = draft.papers === 2 ? draft.p2 : draft.p1;

  return (
    <div className="space-y-4">
      <section aria-label="Trip summary" className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-foreground">{examTitle(draft)}</p>
            <p className="text-sm text-muted-foreground">
              {formatDate(draft.date)} · {draft.papers === 2 ? "2 papers" : "1 paper"} · report{" "}
              {draft.p1.report}, ends {last.end}
            </p>
            <p className="text-sm text-muted-foreground">
              {draft.pickupAddress}, {draft.pickupCity} → {draft.centre || "Exam centre"}, {draft.examCity}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => onSearch({}, true)}>
              Edit details
            </Button>
            <Button variant="ghost" size="sm" onClick={onNew}>
              New trip
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="trip-plans" className={CARD}>
        <h2 id="trip-plans" className="text-lg font-bold tracking-tight text-foreground">
          How do you want to travel?
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {PLANS.map((p) => {
            const on = search.plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => onSearch({ step: "plans", plan: p.id })}
                className={cn(TILE, "grid grid-cols-[auto_minmax(0,1fr)] gap-3", on ? TILE_ON : TILE_OFF)}
              >
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-lg",
                    on ? "bg-primary text-primary-foreground" : "bg-accent text-primary",
                  )}
                >
                  {p.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-foreground">{p.title}</span>
                  <span className="block text-xs text-muted-foreground">{p.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {search.plan && (
        <PlanDetails
          plan={search.plan}
          draft={draft}
          title={examTitle(draft)}
          dayBefore={search.stay === "before"}
          onBudget={(budget) => set({ budget })}
          onStay={(before) =>
            onSearch({ step: "plans", plan: "self", ...(before ? { stay: "before" as const } : {}) })
          }
          onRequest={() => void navigate({ to: "/contact", search: { topic: "trip" } })}
        />
      )}
    </div>
  );
}
