"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { IMPLEMENTATION_STAGES as STAGES } from "@/data/implementationStages";
import { regionNames } from "@/lib/siteConfig";
import { btn, cn } from "@/lib/ui";

const STEP_MS = 2200;
const LAST = STAGES.length - 1;
const cities = regionNames.join(", ").replace(/, ([^,]*)$/, " and $1");

const STATUS = {
  done: { label: "Completed", badge: "border-brand-200 bg-brand-50 text-brand-800" },
  active: { label: "Active Now", badge: "border-brand-600 bg-brand-600 text-white" },
  upcoming: { label: "Upcoming", badge: "border-slate-200 bg-slate-100 text-slate-600" },
};

const statusOf = (i, current) => (i < current ? "done" : i === current ? "active" : "upcoming");

/**
 * Line from one milestone to the next: vertical on phones, horizontal from `lg`. The active stage's line
 * fills over the whole step, so it reaches the next milestone as that one becomes active.
 */
function Segment({ status, running }) {
  const filled = status === "done" || (status === "active" && running);
  const transition = { duration: status === "active" ? STEP_MS / 1000 : 0.2, ease: "linear" };
  return (
    <>
      <span aria-hidden="true" className="absolute top-11 bottom-0 left-[21px] w-0.5 bg-slate-200 lg:hidden">
        <motion.span className="block h-full origin-top bg-brand-600" initial={false} animate={{ scaleY: filled ? 1 : 0 }} transition={transition} />
      </span>
      <span aria-hidden="true" className="absolute top-[21px] left-1/2 hidden h-0.5 w-full bg-slate-200 lg:block">
        <motion.span className="block h-full origin-left bg-brand-600" initial={false} animate={{ scaleX: filled ? 1 : 0 }} transition={transition} />
      </span>
    </>
  );
}

function Milestone({ stage, index, status, viewed, running, onSelect }) {
  const Icon = stage.icon;
  return (
    <li className="relative">
      {index < LAST ? <Segment status={status} running={running} /> : null}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={viewed}
        aria-controls="implementation-stage"
        aria-current={status === "active" ? "step" : undefined}
        className="group relative flex w-full gap-4 rounded-md pb-5 text-left lg:flex-col lg:items-center lg:gap-3 lg:px-3 lg:pb-1 lg:text-center"
      >
        <span className="relative size-11 shrink-0" aria-hidden="true">
          {status === "active" ? <span className="absolute inset-0 animate-step-pulse rounded-full border-2 border-brand-600" /> : null}
          <span
            className={cn(
              "relative flex size-11 items-center justify-center rounded-full border-2 transition-colors duration-300",
              status === "done" && "border-brand-600 bg-brand-600 text-white",
              status === "active" && "border-brand-600 bg-white text-brand-700",
              status === "upcoming" && "border-slate-200 bg-white text-slate-400 group-hover:border-slate-300 group-hover:text-slate-600",
            )}
          >
            {status === "done" ? <Check className="size-5" strokeWidth={3} /> : <Icon className="size-5" />}
          </span>
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "block text-[15px] leading-snug font-semibold text-ink-950 decoration-brand-600 decoration-2 underline-offset-4",
              viewed ? "underline" : "group-hover:underline",
            )}
          >
            {stage.title}
          </span>
          <span className="mt-1 block text-[13px] leading-snug text-slate-600">{stage.summary}</span>
          <span className="sr-only"> ({STATUS[status].label})</span>
        </span>
      </button>
    </li>
  );
}

function StageDetails({ stage, index, status }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="text-lg font-semibold sm:text-xl">
          <span className="mr-2 text-ink-400 tabular-nums">{index + 1}.</span>
          {stage.title}
        </h3>
        <span className={cn("inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-semibold", STATUS[status].badge)}>
          {STATUS[status].label}
        </span>
      </div>
      <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-10">
        {[
          ["What Bitots configures", stage.bitots],
          ["What your hospital shares", stage.hospital],
        ].map(([label, items]) => (
          <div key={label}>
            <h4 className="text-[13px] font-semibold text-ink-500">{label}</h4>
            <ul className="mt-2 border-t border-slate-200">
              {items.map((item) => (
                <li key={item} className="border-b border-slate-200 py-2.5 text-[15px] leading-snug text-slate-700">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Homepage delivery tracker: how Bitots is installed, told like an order tracker. It plays once when it
 * scrolls into view. Clicking a milestone pins its details while the tracker carries on; Replay starts over.
 * With reduced motion it does not auto-play: every stage shows as completed with the first one open.
 */
export default function ImplementationTracker() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0); // STAGES.length once every stage is completed
  const [replays, setReplays] = useState(0);
  const [pinned, setPinned] = useState(null);

  // Gated on inView (false on the server) so the first client render always matches the server's.
  const still = inView && reduce && replays === 0;
  const running = inView && !still;

  useEffect(() => {
    if (!running || step > LAST) return;
    const id = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [running, step, replays]);

  const replay = () => {
    setPinned(null);
    setStep(0);
    setReplays((n) => n + 1);
  };

  const current = still ? STAGES.length : step;
  const finished = current > LAST;
  const viewed = pinned ?? (still ? 0 : Math.min(current, LAST));

  return (
    <section id="implementation" aria-labelledby="implementation-heading" className="section-y scroll-mt-16 border-t border-slate-200 bg-surface">
      <div className="container-page">
        <SectionHeading
          id="implementation-heading"
          align="center"
          eyebrow="Delivery & installation"
          title="Track your hospital from first demo to go-live"
          lead={`Five stages, handled by the Bitots team: on site in ${cities}, and remotely elsewhere in India. Select any stage to see who does what.`}
        />

        <div ref={ref} className="mt-10 overflow-hidden rounded-xl border border-slate-200 bg-white sm:mt-12">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 sm:px-6">
            <p className="inline-flex min-h-8 items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-2.5 text-[10.5px] font-semibold tracking-tight whitespace-nowrap text-brand-800 uppercase tabular-nums sm:px-3 sm:text-xs sm:tracking-normal">
              <span className="relative size-2 shrink-0" aria-hidden="true">
                {finished ? null : <span className="absolute inset-0 animate-step-pulse rounded-full bg-brand-600" />}
                <span className="absolute inset-0 rounded-full bg-brand-600" />
              </span>
              <span>
                Status: Step {Math.min(current, LAST) + 1} of {STAGES.length} · {finished ? "Completed" : "In progress"}
              </span>
            </p>
            <button type="button" onClick={replay} aria-label="Replay the delivery stages" className={cn(btn.base, btn.secondary, btn.sm, "min-w-[44px] shrink-0")}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span className="max-sm:hidden">Replay</span>
            </button>
          </div>

          {/* The key remounts the lines on replay, so they restart empty instead of draining backwards. */}
          <ol key={replays} aria-label="Delivery stages" className="grid px-4 pt-6 sm:px-6 lg:grid-cols-5 lg:px-4 lg:pt-8 lg:pb-7">
            {STAGES.map((s, i) => (
              <Milestone
                key={s.id}
                stage={s}
                index={i}
                status={statusOf(i, current)}
                viewed={i === viewed}
                running={running}
                onSelect={() => setPinned(i)}
              />
            ))}
          </ol>

          {/* Invisible copies of every stage share the grid cell, so the card is always as tall as the tallest one. */}
          <div
            id="implementation-stage"
            role="group"
            aria-label="Stage details"
            aria-live={pinned === null ? "off" : "polite"}
            className="grid border-t border-slate-200 p-4 sm:p-6 lg:p-8"
          >
            {STAGES.map((s, i) => (
              <div key={s.id} aria-hidden="true" className="invisible col-start-1 row-start-1 min-w-0">
                <StageDetails stage={s} index={i} status="upcoming" />
              </div>
            ))}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={STAGES[viewed].id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="col-start-1 row-start-1 min-w-0"
              >
                <StageDetails stage={STAGES[viewed]} index={viewed} status={statusOf(viewed, current)} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
