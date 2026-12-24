import { BedDouble, CarFront, ExternalLink, Route, Users } from "lucide-react";
import type { ReactNode } from "react";
import { CHIP, CHIP_OFF, CHIP_ON } from "@/components/marks-calculator/calculator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findCity, samplePartners, STAYS } from "@/data/trip-data";
import { formatDate } from "@/lib/dates";
import {
  best,
  BUFFER_MIN,
  clock,
  duration,
  journey,
  pickVehicle,
  reverse,
  roadKm,
  sameDay,
  toMinutes,
  vehicleQuotes,
  type Leg,
} from "@/lib/trip";
import { TRIP_REQUEST_KEY, type TripDraft } from "@/lib/trip-storage";
import { cn } from "@/lib/utils";

export type PlanId = "arranged" | "partner" | "self";

export const PLANS: { id: PlanId; title: string; text: string; icon: ReactNode }[] = [
  {
    id: "arranged",
    title: "Same day, we arrange it",
    text: "Go, give the exam and come back. We send a bike, car or bus to fit your budget.",
    icon: <CarFront className="size-5" />,
  },
  {
    id: "partner",
    title: "Travel partner",
    text: "Cheaper. Share the trip with a student going to the same exam city.",
    icon: <Users className="size-5" />,
  },
  {
    id: "self",
    title: "Plan it for me",
    text: "Step by step: bike taxi, bus or train, stay, and the way back home.",
    icon: <Route className="size-5" />,
  },
];

const CARD = "space-y-5 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6";
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const mapsUrl = (path: string, params: Record<string, string>) =>
  `https://www.google.com/maps/${path}/?${new URLSearchParams({ api: "1", ...params }).toString()}`;

function Sample() {
  return (
    <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
      Sample estimate. Fares and timings are approximate until live transport data is connected.
    </p>
  );
}

function Timeline({ items }: { items: { time: string; text: string }[] }) {
  return (
    <ol className="space-y-2">
      {items.map((it) => (
        <li
          key={it.text}
          className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-3 rounded-xl border border-border bg-background px-4 py-2.5 sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <span className="text-sm font-bold text-primary">{it.time}</span>
          <span className="text-sm text-foreground">{it.text}</span>
        </li>
      ))}
    </ol>
  );
}

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-2 hover:underline"
    >
      {children} <ExternalLink className="size-3.5" />
    </a>
  );
}

export function PlanDetails({
  plan,
  draft,
  title,
  dayBefore,
  onBudget,
  onStay,
  onRequest,
}: {
  plan: PlanId;
  draft: TripDraft;
  title: string;
  dayBefore: boolean;
  onBudget: (budget: string) => void;
  onStay: (before: boolean) => void;
  onRequest: () => void;
}) {
  const from = findCity(draft.pickupCity);
  const to = findCity(draft.examCity);
  const last = draft.papers === 2 ? draft.p2 : draft.p1;
  const report = toMinutes(draft.p1.report);
  const examEnd = toMinutes(last.end);
  if (!from || !to || report === null || examEnd === null) return null;

  const km = roadKm(from, to);
  const pickup = `${draft.pickupAddress}, ${from.name}`;
  const centre = draft.centre ? `${draft.centre}, ${to.name}` : `Exam centre, ${to.name}`;
  const base = [
    `Exam: ${title}, ${formatDate(draft.date)} (${draft.papers === 2 ? "2 papers" : "1 paper"})`,
    `Reporting ${draft.p1.report}, exam ends ${last.end}`,
    `Pickup: ${pickup}${draft.pin ? ` - ${draft.pin}` : ""}`,
    ...(draft.geo ? [`Pinned location: ${draft.geo.lat.toFixed(5)}, ${draft.geo.lng.toFixed(5)}`] : []),
    `Exam centre: ${centre}`,
  ];
  const request = (lines: string[]) => {
    try {
      window.sessionStorage.setItem(TRIP_REQUEST_KEY, [...lines, ...base].join("\n"));
    } catch {
      // The contact form still opens; the visitor types the details.
    }
    onRequest();
  };

  if (plan === "arranged") {
    const budget = draft.budget ? Number(draft.budget) : null;
    const { quote, withinBudget } = pickVehicle(km, budget);
    const t = sameDay(report, examEnd, quote.minutes);
    return (
      <section aria-label="Same day, we arrange it" className={CARD}>
        <h2 className="text-lg font-bold tracking-tight text-foreground">Same-day round trip</h2>
        <label className="block max-w-xs space-y-1">
          <span className="block text-sm font-semibold text-foreground">Your budget for the round trip (₹)</span>
          <Input
            inputMode="numeric"
            placeholder="Leave empty for the cheapest"
            value={draft.budget}
            onChange={(e) => onBudget(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="bg-background"
          />
        </label>
        <ul className="grid gap-2 sm:grid-cols-3">
          {vehicleQuotes(km).map((q) => {
            const on = q.id === quote.id;
            return (
              <li
                key={q.id}
                className={cn(
                  "rounded-xl border p-4",
                  on ? "border-primary bg-accent" : "border-border bg-background",
                )}
              >
                <p className="text-sm font-bold text-foreground">
                  {q.label}
                  {on && <span className="ml-2 text-xs font-semibold text-primary">Our pick</span>}
                </p>
                <p className="text-2xl font-bold text-primary">{rupees(q.fare)}</p>
                <p className="text-xs text-muted-foreground">
                  round trip · {duration(q.minutes)} each way · {km} km
                </p>
              </li>
            );
          })}
        </ul>
        {!withinBudget && (
          <p role="status" className="rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
            Your budget is below our cheapest option ({rupees(quote.fare)}). A travel partner may cost less.
          </p>
        )}
        {!t.ok && (
          <p role="status" className="rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
            Same day is tight for this distance. Reaching {to.name} a day before is safer: see “Plan it for me”.
          </p>
        )}
        <Timeline
          items={[
            { time: clock(t.leave), text: `${quote.label} picks you up at ${pickup}` },
            { time: clock(report - BUFFER_MIN), text: `Reach ${centre}, ${BUFFER_MIN} minutes before reporting` },
            { time: clock(examEnd), text: "Exam ends" },
            { time: clock(t.startBack), text: "Return trip starts from the centre" },
            { time: clock(t.home), text: "Back at your pickup point" },
          ]}
        />
        <Sample />
        <Button
          size="lg"
          onClick={() =>
            request([`Plan: same-day round trip by ${quote.label}, about ${rupees(quote.fare)}`])
          }
        >
          Request this trip
        </Button>
      </section>
    );
  }

  if (plan === "partner") {
    return (
      <section aria-label="Travel partner" className={CARD}>
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Students going from {from.name} to {to.name}
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {samplePartners(from.name, km).map((p) => (
            <li key={p.name} className="space-y-1 rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-bold text-foreground">{p.name}</p>
              <p className="text-sm text-muted-foreground">{p.vehicle}</p>
              <p className="text-sm text-muted-foreground">
                From {p.from} · {p.seats} {p.seats === 1 ? "seat" : "seats"}
              </p>
              <p className="text-sm font-bold text-primary">About {rupees(p.share)} your share</p>
              <p className="text-xs text-muted-foreground">Phone {p.phone}</p>
            </li>
          ))}
        </ul>
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
          Sample people for now. Real students appear here once sign-up is open. Travel only with people you trust.
        </p>
        <Button size="lg" onClick={() => request(["Plan: please connect me with a travel partner"])}>
          Ask us to connect you
        </Button>
      </section>
    );
  }

  const legs = journey(from, to, pickup, centre);
  const cheap = best(legs, "fare");
  const fast = best(legs, "minutes");
  const t = sameDay(report, examEnd, cheap.minutes);
  // Reaching a day before: arrive by 8 PM, then a short ride from the stay to the centre.
  const arriveBefore = 20 * 60 - 1440;
  const go = dayBefore
    ? [
        { time: clock(arriveBefore - cheap.minutes), text: `Leave ${pickup}` },
        { time: clock(arriveBefore), text: `Reach ${to.name} and check in near the centre` },
        { time: clock(report - 45), text: "Leave your stay for the centre" },
      ]
    : [
        { time: clock(t.leave), text: `Leave ${pickup}` },
        { time: clock(report - BUFFER_MIN), text: `Reach ${centre}` },
      ];

  return (
    <section aria-label="Plan it for me" className={CARD}>
      <h2 className="text-lg font-bold tracking-tight text-foreground">
        Your plan: {from.name} to {to.name}, {km} km
      </h2>
      <div className="flex flex-wrap gap-2">
        {[false, true].map((b) => (
          <button
            key={String(b)}
            type="button"
            aria-pressed={dayBefore === b}
            onClick={() => onStay(b)}
            className={cn(CHIP, dayBefore === b ? CHIP_ON : CHIP_OFF)}
          >
            {b ? "Reach one day before" : "Go on the exam day"}
          </button>
        ))}
      </div>
      {!dayBefore && !t.ok && (
        <p role="status" className="rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
          You would have to leave at {clock(t.leave)}. Reaching one day before is safer.
        </p>
      )}

      <ul className="grid gap-2 sm:grid-cols-2">
        <li className="rounded-xl border border-border bg-background p-4">
          <p className="text-xs font-semibold text-muted-foreground">Cheapest, one way</p>
          <p className="text-2xl font-bold text-primary">{rupees(cheap.fare)}</p>
          <p className="text-xs text-muted-foreground">
            {duration(cheap.minutes)} · round trip about {rupees(cheap.fare * 2)}
          </p>
        </li>
        <li className="rounded-xl border border-border bg-background p-4">
          <p className="text-xs font-semibold text-muted-foreground">Fastest, one way</p>
          <p className="text-2xl font-bold text-primary">{rupees(fast.fare)}</p>
          <p className="text-xs text-muted-foreground">
            {duration(fast.minutes)} · round trip about {rupees(fast.fare * 2)}
          </p>
        </li>
      </ul>

      <div className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Going</h3>
        <Timeline items={go} />
        <Legs legs={legs} cheapest={cheap.picks.map((p) => p.mode)} />
        <ExtLink href={mapsUrl("dir", { origin: pickup, destination: centre, travelmode: "transit" })}>
          Open this route in Google Maps
        </ExtLink>
      </div>

      {dayBefore && (
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
            <BedDouble className="size-4 text-primary" /> Stay near the centre
          </h3>
          <ul className="grid gap-2 md:grid-cols-3">
            {STAYS.map((s) => (
              <li key={s.type} className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-bold text-foreground">{s.type}</p>
                <p className="text-sm font-bold text-primary">{s.price}</p>
                <p className="text-xs text-muted-foreground">{s.note}</p>
              </li>
            ))}
          </ul>
          <ExtLink href={mapsUrl("search", { query: `hotels near ${centre}` })}>
            See hotels near the centre on Google Maps
          </ExtLink>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Coming back home</h3>
        <Timeline
          items={[
            { time: clock(examEnd), text: "Exam ends" },
            { time: clock(examEnd + BUFFER_MIN), text: `Leave ${centre}` },
            { time: clock(examEnd + BUFFER_MIN + cheap.minutes), text: `Reach ${pickup}` },
          ]}
        />
        <Legs legs={reverse(legs)} cheapest={[...cheap.picks].reverse().map((p) => p.mode)} />
      </div>
      <Sample />
    </section>
  );
}

function Legs({ legs, cheapest }: { legs: Leg[]; cheapest: string[] }) {
  return (
    <ol className="space-y-3">
      {legs.map((l, i) => (
        <li key={`${l.from}|${l.to}`} className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm font-bold text-foreground">
            {legs.length > 1 && `${i + 1}. `}
            {l.from} → {l.to}
            <span className="ml-2 font-medium text-muted-foreground">{l.km} km</span>
          </p>
          <ul className="mt-2 divide-y divide-border">
            {l.options.map((o) => (
              <li
                key={o.mode}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 py-2 text-sm"
              >
                <span className="min-w-0 text-foreground">
                  {o.mode}
                  <span
                    className={cn(
                      "ml-2 rounded-full px-2 py-0.5 text-xs font-semibold",
                      o.kind === "Govt" ? "bg-success-soft text-success" : "bg-accent text-primary",
                    )}
                  >
                    {o.kind}
                  </span>
                  {cheapest[i] === o.mode && (
                    <span className="ml-2 text-xs font-semibold text-primary">Cheapest</span>
                  )}
                </span>
                <span className="text-right">
                  <span className="font-bold text-foreground">{rupees(o.fare)}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{duration(o.minutes)}</span>
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
