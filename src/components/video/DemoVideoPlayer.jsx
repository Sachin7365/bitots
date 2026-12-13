"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BedDouble, Fingerprint, LayoutDashboard, MousePointerClick, Play, Receipt, VideoOff } from "lucide-react";
import TiltCard from "@/components/motion/TiltCard";
import { DASHBOARD_SCREEN } from "@/data/screenshots";
import { PLAY_WALKTHROUGH, scrollToId, WALKTHROUGH_PLAYER_ID } from "@/lib/demoEvents";
import { siteConfig } from "@/lib/siteConfig";
import { cn } from "@/lib/ui";

const CHAPTER_ICONS = [LayoutDashboard, Fingerprint, BedDouble, Receipt];
const { localSrc, externalUrl, posterSrc, duration, title, chapters } = siteConfig.demoVideo;

const stamp = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** YouTube / Vimeo links play in an embed; any other URL (or the local file) plays in the native player. */
function resolveSource(url) {
  if (!url) return { kind: "file", src: localSrc };
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt)
    return {
      kind: "embed",
      embed: (t) => `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&start=${t}`,
    };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo)
    return {
      kind: "embed",
      embed: (t) => `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1#t=${t}s`,
    };
  return { kind: "file", src: url };
}
const SOURCE = resolveSource(externalUrl);

const MIN_VISIBLE = 0.25; // playback pauses once less than this share of the frame is on screen

function isOnScreen(el) {
  const { top, bottom, height } = el.getBoundingClientRect();
  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height * MIN_VISIBLE;
}

/** Pause without touching currentTime, so Play resumes from the same second. Fullscreen and PiP keep playing. */
function pauseOffScreen(v) {
  if (!v || v.paused || v.ended) return;
  if (document.fullscreenElement === v || v.webkitDisplayingFullscreen || document.pictureInPictureElement === v) return;
  v.pause();
}

/**
 * Cinema-frame walkthrough player with clickable chapters. The <video> is mounted from the start with
 * preload="metadata" (a small range request), so Play can call video.play() inside the click itself and a
 * missing file is detected before anyone clicks — the frame then shows a fallback, never a black box.
 * Scrolling the frame away pauses the native player (an external YouTube/Vimeo embed is not paused).
 */
export default function DemoVideoPlayer() {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [embedStart, setEmbedStart] = useState(0);

  const activeChapter = started ? chapters.findLastIndex((c) => time >= c.at) : -1;

  const playFrom = (seconds = 0) => {
    if (failed) return;
    setStarted(true);
    if (SOURCE.kind === "embed") {
      setEmbedStart(seconds);
      setTime(seconds);
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = seconds;
    setTime(seconds);
    v.play().catch(() => {}); // blocked autoplay just leaves the native controls for a second tap
  };

  // On phones the chapter list can be on screen without the frame: bring the frame back before playing.
  const playChapter = (seconds) => {
    if (!isOnScreen(frameRef.current)) scrollToId(WALKTHROUGH_PLAYER_ID, "center");
    playFrom(seconds);
  };

  // Hero "Watch walkthrough" button: the event fires inside that click, so play() keeps the user's gesture.
  // A video paused part-way resumes; otherwise it starts from the beginning.
  const onPlayRequest = useEffectEvent(() => {
    const v = videoRef.current;
    flushSync(() => playFrom(v && !v.ended ? v.currentTime : 0)); // commit now: a hidden video cannot take focus
    v?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const onPlay = () => onPlayRequest();
    window.addEventListener(PLAY_WALKTHROUGH, onPlay);
    return () => window.removeEventListener(PLAY_WALKTHROUGH, onPlay);
  }, []);

  // Pause when the frame leaves the screen. The observer only reports crossings, so `scrollend` covers playback
  // that began off screen: the hero click starts it at once, and the visitor may interrupt the scroll.
  useEffect(() => {
    const frame = frameRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < MIN_VISIBLE) pauseOffScreen(videoRef.current);
      },
      { threshold: MIN_VISIBLE },
    );
    const onScrollEnd = () => {
      if (!isOnScreen(frame)) pauseOffScreen(videoRef.current);
    };
    observer.observe(frame);
    document.addEventListener("scrollend", onScrollEnd);
    return () => {
      observer.disconnect();
      document.removeEventListener("scrollend", onScrollEnd);
    };
  }, []);

  const onTimeUpdate = (e) => {
    const t = e.currentTarget.currentTime;
    // Only re-render when the chapter or the whole second changes.
    setTime((prev) => (Math.floor(prev) === Math.floor(t) ? prev : t));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
      {/* ── cinema frame ── */}
      <TiltCard className="min-w-0">
        {/* scroll-mb balances scroll-mt, so block: "center" lands the frame mid-screen below the navbar */}
        <div
          ref={frameRef}
          id={WALKTHROUGH_PLAYER_ID}
          className="ink-dots scroll-mt-24 scroll-mb-20 rounded-xl p-2 shadow-[0_32px_64px_-36px_rgb(1_0_42/0.55)] sm:p-3"
        >
          <div className="flex h-9 items-center justify-between gap-3 px-1.5 sm:px-2">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-ink-700" />
              <span className="size-2.5 rounded-full bg-ink-700" />
              <span className="size-2.5 rounded-full bg-brand-400" />
            </span>
            <p className="min-w-0 truncate text-center text-[11px] font-semibold tracking-wide text-ink-200 sm:text-xs">{title}</p>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-300">{duration}</span>
          </div>

          <div className="relative mt-1 aspect-video overflow-hidden rounded-lg bg-ink-900 ring-1 ring-white/10">
            {SOURCE.kind === "file" ? (
              <video
                ref={videoRef}
                src={SOURCE.src}
                poster={posterSrc || undefined}
                preload="metadata"
                playsInline
                controls={started}
                onError={() => setFailed(true)}
                onTimeUpdate={onTimeUpdate}
                onPlay={() => setStarted(true)}
                className={cn("absolute inset-0 size-full bg-black object-contain", !started && "invisible")}
              >
                Your browser cannot play this video.
              </video>
            ) : started ? (
              <iframe
                key={embedStart}
                src={SOURCE.embed(embedStart)}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 size-full"
              />
            ) : null}

            <AnimatePresence>
              {!started || failed ? (
                <motion.div
                  key={failed ? "failed" : "poster"}
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  {posterSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element -- optional poster path from config, size unknown
                    <img src={posterSrc} alt="" className="absolute inset-0 size-full object-cover" />
                  ) : (
                    <Image
                      src={DASHBOARD_SCREEN.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 860px, 100vw"
                      className="object-cover object-left-top"
                    />
                  )}
                  {/* the preview stays at full clarity; only the fallback message needs a scrim behind its text */}
                  {failed ? <div className="absolute inset-0 bg-ink-950/80" aria-hidden="true" /> : null}

                  {failed ? (
                    <div className="relative flex size-full flex-col items-center justify-center px-6 text-center">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white/10 text-brand-400">
                        <VideoOff className="size-6" aria-hidden="true" />
                      </span>
                      <p className="mt-4 max-w-md text-[15px] font-semibold text-white">The walkthrough video isn&apos;t available right now.</p>
                      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-ink-200">
                        Explore the same screens yourself in the interactive product tour below.
                      </p>
                      {process.env.NODE_ENV !== "production" ? (
                        <p className="mt-3 max-w-md rounded-md border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-ink-200">
                          Dev: add the file at public{localSrc} or set demoVideo.externalUrl in siteConfig.js
                        </p>
                      ) : null}
                      <Link
                        href="#live-demo"
                        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                      >
                        <MousePointerClick className="size-4" aria-hidden="true" />
                        Open the interactive tour
                      </Link>
                    </div>
                  ) : (
                    // The whole preview is the play target; the visible cue is a compact pill in the corner,
                    // so the dashboard in the poster stays unblocked.
                    <button
                      type="button"
                      onClick={() => playFrom(0)}
                      className="group absolute inset-0 size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-400"
                      aria-label={`Play the Bitots walkthrough video (${duration})`}
                    >
                      <span className="absolute bottom-3 left-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-ink-950 py-1 pr-3.5 pl-1 text-[12px] font-semibold sm:bottom-4 sm:left-4 sm:min-h-[44px] sm:gap-2.5 sm:py-1.5 sm:pr-4 sm:pl-1.5 sm:text-[13px] text-white shadow-[0_10px_24px_-10px_rgb(1_0_42/0.7)] ring-1 ring-white/10 transition-[background-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:bg-ink-800 group-active:translate-y-0">
                        <span className="flex size-7 items-center justify-center rounded-full bg-brand-600 text-white sm:size-8" aria-hidden="true">
                          <Play className="ml-0.5 size-3.5 fill-current" />
                        </span>
                        <span aria-hidden="true">
                          Play<span className="hidden sm:inline"> walkthrough</span> · <span className="tabular-nums">{duration}</span>
                        </span>
                      </span>
                    </button>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </TiltCard>

      {/* ── chapters ── */}
      <div className="min-w-0">
        <p className="eyebrow text-ink-500">Jump to a chapter</p>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {chapters.map((c, i) => {
            const Icon = CHAPTER_ICONS[i % CHAPTER_ICONS.length];
            const active = i === activeChapter;
            const end = chapters[i + 1]?.at;
            const progress = active && end ? Math.min(1, (time - c.at) / (end - c.at)) : active ? 1 : 0;
            return (
              <li key={c.at}>
                <motion.button
                  type="button"
                  onClick={() => playChapter(c.at)}
                  disabled={failed}
                  whileHover={failed ? undefined : { y: -2 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "relative flex min-h-[48px] w-full items-start gap-3 overflow-hidden rounded-lg border bg-white p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    active ? "border-ink-950" : "border-slate-200 hover:border-ink-300",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-md transition-colors",
                      active ? "bg-ink-950 text-brand-400" : "bg-slate-100 text-ink-950",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="font-mono text-[12px] font-semibold tabular-nums text-ink-500">{stamp(c.at)}</span>
                    <span className="block text-[14px] leading-snug font-semibold text-ink-950">{c.title}</span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-slate-500">{c.body}</span>
                  </span>
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-100">
                    <span
                      className="block h-full origin-left bg-brand-600 transition-transform duration-500 ease-linear"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
