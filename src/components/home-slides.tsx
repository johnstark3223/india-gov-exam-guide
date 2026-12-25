import { Link } from "@tanstack/react-router";
import {
  BellRing,
  Calculator,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
  Route,
  Send,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import alerts from "@/assets/exam-alerts.webp.asset.json";
import trip from "@/assets/exam-trip.webp.asset.json";
import marks from "@/assets/marks-calculator.webp.asset.json";
import { TELEGRAM_URL, WHATSAPP_URL } from "@/components/social-links";
import { cn } from "@/lib/utils";

/** Time each slide stays before the next one swipes in. */
const SLIDE_MS = 4000;

const CTA =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold shadow-card transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const CTA_PRIMARY = `${CTA} bg-primary text-primary-foreground hover:bg-primary/90`;
const ROUND =
  "flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type Slide = {
  name: string;
  tag: string;
  icon: ReactNode;
  title: ReactNode;
  text: string;
  image: string;
  actions: ReactNode;
};

const SLIDES: Slide[] = [
  {
    name: "Exam alerts",
    tag: "Free exam alerts",
    icon: <BellRing className="size-3.5" />,
    title: (
      <>
        Never miss a government exam date <span className="text-primary">again.</span>
      </>
    ),
    text: "New forms, admit cards, answer keys and results reach your phone the day they come out.",
    image: alerts.url,
    actions: (
      <>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className={`${CTA} bg-success text-primary-foreground hover:bg-success/90`}
        >
          <MessageCircle className="size-4 shrink-0" />
          Join WhatsApp
        </a>
        <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className={CTA_PRIMARY}>
          <Send className="size-4 shrink-0" />
          Join Telegram
        </a>
      </>
    ),
  },
  {
    name: "Marks Calculator",
    tag: "Marks Calculator",
    icon: <Calculator className="size-3.5" />,
    title: (
      <>
        Know your marks <span className="text-primary">before the result.</span>
      </>
    ),
    text: "Pick your exam and shift, mark your answers and see your score with negative marking.",
    image: marks.url,
    actions: (
      <Link to="/marks-calculator" className={CTA_PRIMARY}>
        <Calculator className="size-4 shrink-0" />
        Check my marks
      </Link>
    ),
  },
  {
    name: "Exam Trip Planner",
    tag: "Exam Trip Planner",
    icon: <Route className="size-3.5" />,
    title: (
      <>
        Reach your exam centre <span className="text-primary">on time.</span>
      </>
    ),
    text: "A same-day ride, a travel partner, or a full plan by bus and train with stay and return.",
    image: trip.url,
    actions: (
      <Link to="/exam-trip-planner" className={CTA_PRIMARY}>
        <Route className="size-4 shrink-0" />
        Plan my trip
      </Link>
    ),
  },
];

export function HomeSlides() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const touchX = useRef<number | null>(null);

  // Decided after the page loads: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [playing]);

  // Choosing a slide by hand stops the timer.
  function show(i: number) {
    setPlaying(false);
    setIndex((i + SLIDES.length) % SLIDES.length);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="hero-surface overflow-hidden rounded-2xl border border-border shadow-card"
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const end = e.changedTouches[0]?.clientX;
        if (touchX.current === null || end === undefined) return;
        const dx = end - touchX.current;
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div
        className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {SLIDES.map((s, i) => (
          <div
            key={s.name}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}: ${s.name}`}
            inert={i !== index}
            className="grid w-full shrink-0 items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] lg:px-12"
          >
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
                {s.icon}
                {s.tag}
              </p>
              <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                {s.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{s.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">{s.actions}</div>
            </div>
            <img
              src={s.image}
              alt=""
              width={960}
              height={720}
              fetchPriority={i === 0 ? "high" : "low"}
              className="mx-auto h-auto w-56 rounded-2xl sm:w-64 md:w-72 lg:w-80"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 px-6 pb-5">
        <button type="button" className={ROUND} onClick={() => show(index - 1)} aria-label="Previous slide">
          <ChevronLeft className="size-4" />
        </button>
        <div className="flex items-center gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => show(i)}
              aria-label={`Show ${s.name}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                i === index ? "w-7 bg-primary" : "w-2.5 bg-input hover:bg-ring",
              )}
            />
          ))}
        </div>
        <button type="button" className={ROUND} onClick={() => show(index + 1)} aria-label="Next slide">
          <ChevronRight className="size-4" />
        </button>
        <button
          type="button"
          className={ROUND}
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause slides" : "Play slides"}
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
    </section>
  );
}
