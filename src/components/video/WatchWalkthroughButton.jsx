"use client";

import { Play } from "lucide-react";
import { PLAY_WALKTHROUGH, scrollToId, WALKTHROUGH_PLAYER_ID } from "@/lib/demoEvents";
import { siteConfig } from "@/lib/siteConfig";
import { cn } from "@/lib/ui";

const minutes = siteConfig.demoVideo.duration.replace(/^0/, ""); // "02:27" -> "2:27"

/**
 * Compact hero trigger: centres the video frame on screen and starts it inside the same click (so playback
 * with sound is allowed). Without JavaScript it is a plain link to the frame.
 */
export default function WatchWalkthroughButton({ className }) {
  const onClick = (e) => {
    if (!scrollToId(WALKTHROUGH_PLAYER_ID, "center")) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(PLAY_WALKTHROUGH));
  };

  return (
    <a
      href={`#${WALKTHROUGH_PLAYER_ID}`}
      onClick={onClick}
      className={cn(
        "group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border-2 border-ink-950 bg-white py-1 pr-4 pl-1.5 text-[15px] font-semibold text-ink-950 transition-colors duration-150 hover:bg-ink-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-brand-600 text-white transition-transform duration-200 group-hover:scale-110">
        <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />
      </span>
      Watch walkthrough
      <span className="font-mono text-xs font-medium text-slate-500 tabular-nums transition-colors group-hover:text-ink-200">({minutes})</span>
    </a>
  );
}
