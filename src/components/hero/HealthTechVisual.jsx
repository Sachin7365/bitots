"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Fingerprint, FlaskConical, HeartPulse, IndianRupee, Scan, Stethoscope } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";
import { cn } from "@/lib/ui";

/*
 * The stage keeps a fixed aspect ratio per breakpoint, so node positions (% of the stage) and the
 * connector angles derived from them stay exact at any width. Phones use 3 + 3 cards around the hub;
 * `sm` and up use a staggered six-point orbit. Keep these sizes in step with the aspect classes below.
 */
const PHONE_STAGE = { w: 335, h: 224 };
const DESKTOP_STAGE = { w: 600, h: 440 };

/** Length (% of stage width) and angle of the line from the stage centre to a node at [x%, y%]. */
function spoke([x, y], { w, h }) {
  const dx = ((x - 50) / 100) * w;
  const dy = ((y - 50) / 100) * h;
  return {
    length: `${((Math.hypot(dx, dy) / w) * 100).toFixed(3)}%`,
    angle: `${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(3)}deg`,
  };
}

const NODES = [
  {
    id: "care",
    label: "OPD & IPD",
    tag: "Unified Care",
    icon: Stethoscope,
    trail: "Patient UHID → OPD → Lab → Central Bill",
    phone: [17, 19],
    desktop: [27, 17],
  },
  {
    id: "abdm",
    label: "ABDM & ABHA",
    tag: "M1·M2·M3 Ready",
    icon: Fingerprint,
    trail: "Scan & Share → ABHA → OPD Token",
    phone: [50, 19],
    desktop: [73, 17],
  },
  {
    id: "billing",
    label: "Central Billing",
    tag: "Zero Leakage",
    icon: IndianRupee,
    trail: "Ward + Lab → One Final Bill",
    phone: [83, 19],
    desktop: [19, 50],
  },
  {
    id: "lims",
    label: "Pathology LIMS",
    tag: "Instant Reports",
    icon: FlaskConical,
    trail: "Order → Barcode → Approved Report",
    phone: [17, 81],
    desktop: [81, 50],
  },
  {
    id: "ris",
    label: "Radiology RIS",
    tag: "Worklist & Sign-off",
    icon: Scan,
    trail: "Order → Worklist → Signed Report",
    phone: [50, 81],
    desktop: [27, 83],
  },
  {
    id: "pmjay",
    label: "Ayushman PM-JAY",
    tag: "NHCX Ready",
    icon: HeartPulse,
    trail: "Admission → Package → Claim File",
    phone: [83, 81],
    desktop: [73, 83],
  },
].map((n) => {
  const p = spoke(n.phone, PHONE_STAGE);
  const d = spoke(n.desktop, DESKTOP_STAGE);
  return {
    ...n,
    position: { "--x": `${n.phone[0]}%`, "--y": `${n.phone[1]}%`, "--sm-x": `${n.desktop[0]}%`, "--sm-y": `${n.desktop[1]}%` },
    line: { "--len": p.length, "--angle": p.angle, "--sm-len": d.length, "--sm-angle": d.angle },
  };
});

/* Four heartbeats, drawn left to right on a 1200-unit strip that spans the stage. */
const BEAT = "h96 q14 -16 28 0 h14 l8 10 l14 -62 l16 88 l10 -36 h22 q18 -22 36 0 h56";
const ECG_PATH = `M0 60 ${BEAT} ${BEAT} ${BEAT} ${BEAT}`;

function EcgTrace({ className }) {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none" className={cn("block h-full", className)}>
      <path d={ECG_PATH} strokeOpacity="0.25" strokeWidth="6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={ECG_PATH} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Bedside-monitor sweep, left to right. A window 35% of the stage wide travels across while the bright trace
 * inside it moves back by the same distance, so the trace stays put and only the lit part advances. This
 * keeps the loop on `transform` (an animated stroke-dashoffset would repaint every frame).
 */
function EcgWave() {
  return (
    <div className="absolute inset-x-0 top-1/2 h-[38%] -translate-y-1/2 overflow-hidden" aria-hidden="true">
      <EcgTrace className="absolute inset-0 w-full stroke-brand-400 opacity-20" />
      <div className="absolute inset-y-0 left-0 w-[35%] animate-ecg-window overflow-hidden mask-[linear-gradient(90deg,transparent,#000_80%,#000_97%,transparent)] motion-reduce:hidden">
        <div className="h-full w-[285.7143%] animate-ecg-hold">
          <EcgTrace className="w-full stroke-brand-400" />
        </div>
      </div>
    </div>
  );
}

function Connector({ node, active }) {
  return (
    <span
      aria-hidden="true"
      style={node.line}
      className={cn(
        "absolute top-1/2 left-1/2 h-[1.5px] w-(--len) origin-left rotate-(--angle) overflow-hidden transition-colors duration-200 sm:w-(--sm-len) sm:rotate-(--sm-angle)",
        active ? "text-brand-400" : "text-ink-500",
      )}
    >
      <span className="block h-full w-[calc(100%+10px)] animate-dash-flow bg-[repeating-linear-gradient(90deg,currentColor_0_5px,transparent_5px_10px)]" />
    </span>
  );
}

function Node({ node, active, onSelect }) {
  const Icon = node.icon;
  return (
    <li
      style={node.position}
      className="absolute top-(--y) left-(--x) w-[31.5%] -translate-x-1/2 -translate-y-1/2 sm:top-(--sm-y) sm:left-(--sm-x) sm:w-44"
    >
      <motion.button
        type="button"
        aria-pressed={active}
        onPointerEnter={(e) => e.pointerType === "mouse" && onSelect(node.id)}
        onFocus={() => onSelect(node.id)}
        onClick={() => onSelect(node.id)}
        whileHover={{ y: -3, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className={cn(
          "flex min-h-[60px] w-full flex-col items-center justify-center gap-1 rounded-lg border py-1.5 text-center backdrop-blur-md transition-[background-color,border-color] duration-200 focus-visible:outline-brand-400 sm:flex-row sm:justify-start sm:gap-2 sm:rounded-xl sm:px-2 sm:py-2.5 sm:text-left",
          active ? "border-brand-400 bg-brand-800/70" : "border-white/15 bg-ink-800/70",
        )}
      >
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-md transition-colors duration-200 sm:size-8",
            active ? "text-brand-400 sm:bg-brand-400 sm:text-ink-950" : "text-brand-400 sm:bg-white/10",
          )}
        >
          <Icon className="size-4 sm:size-[18px]" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-[10.5px] leading-tight font-semibold tracking-tighter whitespace-nowrap text-white sm:text-[13px] sm:tracking-tight">{node.label}</span>
          <span className={cn("mt-0.5 block text-[10px] leading-tight tracking-tight whitespace-nowrap sm:text-[11px]", active ? "text-brand-200" : "text-ink-200")}>
            {node.tag}
          </span>
        </span>
      </motion.button>
    </li>
  );
}

/**
 * Homepage hero centrepiece: six Bitots modules wired to one core over a left-to-right ECG sweep. Hovering,
 * focusing or tapping a module lights its connection and shows that module's data path in the ticker.
 * Everything renders on the server at full opacity; the loops animate `transform`/`opacity` only and
 * stop under reduced motion (global rule in globals.css).
 */
export default function HealthTechVisual({ className }) {
  const [activeId, setActiveId] = useState(NODES[0].id);
  const active = NODES.find((n) => n.id === activeId);

  return (
    <div
      role="group"
      aria-label="How Bitots modules connect to one patient record"
      className={cn("w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-ink-950 shadow-2xl", className)}
    >
      <div className="ink-dots relative isolate aspect-[335/224] sm:aspect-[600/440]">
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_65%_at_50%_50%,color-mix(in_oklab,var(--color-brand-600)_45%,transparent),transparent)]"
          aria-hidden="true"
        />
        <EcgWave />
        {NODES.map((n) => (
          <Connector key={n.id} node={n} active={n.id === activeId} />
        ))}

        <div className="absolute top-1/2 left-1/2 size-11 -translate-x-1/2 -translate-y-1/2 sm:size-20" aria-hidden="true">
          <span className="absolute inset-0 animate-hub-sonar rounded-full border-2 border-brand-400" />
          <span className="absolute inset-0 animate-hub-sonar rounded-full border-2 border-brand-600 [animation-delay:-1.8s]" />
          <span className="absolute inset-0 overflow-hidden rounded-full bg-ink-950 shadow-[0_0_36px_rgb(38_185_199/0.45)] ring-2 ring-brand-400">
            <Image src={siteConfig.logo.src} alt="" fill sizes="80px" loading="eager" className="object-cover" />
          </span>
        </div>

        <ul aria-label="Bitots modules">
          {NODES.map((n) => (
            <Node key={n.id} node={n} active={n.id === activeId} onSelect={setActiveId} />
          ))}
        </ul>
      </div>

      <div className="flex h-10 items-center gap-2 border-t border-white/10 bg-ink-900 px-2.5 text-[11px] tracking-tight sm:h-12 sm:gap-2.5 sm:px-5 sm:text-[13px] sm:tracking-normal">
        <span className="size-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden="true" />
        <p className="flex min-w-0 gap-1.5 whitespace-nowrap" aria-live="polite">
          <span className="font-semibold text-brand-400">Live Sync:</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.14 }}
              className="truncate font-medium text-ink-100"
            >
              {active.trail}
            </motion.span>
          </AnimatePresence>
        </p>
      </div>
    </div>
  );
}
