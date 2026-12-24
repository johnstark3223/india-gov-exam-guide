import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { TripPlanner, type TripSearch } from "@/components/trip-planner/planner";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/exam-trip-planner")({
  // Step 1 and nothing chosen stay out of the URL.
  validateSearch: (search: Record<string, unknown>): TripSearch => {
    const out: TripSearch = {};
    const step = search["step"];
    const plan = search["plan"];
    if (step === "pickup" || step === "plans") out.step = step;
    if (plan === "arranged" || plan === "partner" || plan === "self") out.plan = plan;
    if (search["stay"] === "before") out.stay = "before";
    return out;
  },
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "/exam-trip-planner",
      "Exam Centre Trip Planner for Govt Exams | GovtIndiaExam",
      "Plan your trip to the exam centre: enter your exam, timings and pickup point, then choose a same-day ride, a travel partner or a step-by-step plan by bus and train with stay and return.",
    ),
  component: TripPlannerPage,
});

const HOW = [
  { title: "Tell us your exam", text: "Exam, date, reporting and finish time, one or two papers, city and centre." },
  { title: "Set your pickup point", text: "Your address, PIN code, or pin your exact spot." },
  { title: "Pick a plan", text: "A same-day ride we arrange, a travel partner, or a full plan with stay and return." },
];

function TripPlannerPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <>
      <main className="page-enter w-full flex-1 space-y-6 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 border-l-4 border-primary pl-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
            <RouteIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Exam Trip Planner
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Reach your exam centre on time and get back home. Central and state exams.
            </p>
          </div>
        </div>

        <TripPlanner
          search={search}
          onSearch={(next, push) =>
            void navigate({ to: ".", search: next, replace: !push, resetScroll: Boolean(push) })
          }
        />

        <section
          aria-labelledby="trip-how"
          className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
        >
          <h2 id="trip-how" className="text-lg font-bold tracking-tight text-foreground">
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
