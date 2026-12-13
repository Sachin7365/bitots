import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import HealthTechVisual from "@/components/hero/HealthTechVisual";
import HeroBackdrop from "@/components/ui/HeroBackdrop";
import WatchWalkthroughButton from "@/components/video/WatchWalkthroughButton";
import { BOOK_DEMO_HREF, primaryPhone, regionNames } from "@/lib/siteConfig";
import { btn, cn } from "@/lib/ui";

/**
 * Above-the-fold hero: one short message beside the module visual, sized to a single screen. Phones also
 * subtract the sticky MobileCTABar (4.5rem) so nothing sits behind it. Fully server-rendered with no
 * entrance animation; HealthTechVisual and the walkthrough button are the only client islands.
 */
export default function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="hero-wash relative isolate flex min-h-[calc(100svh-8.5rem)] items-center border-b border-slate-200 md:min-h-[calc(100svh-4rem)]"
    >
      <HeroBackdrop />
      <div className="container-page grid gap-3 pt-3 pb-20 sm:gap-8 sm:pt-8 sm:pb-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12">
        <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
          <p className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 text-[11px] font-semibold tracking-tight whitespace-nowrap text-brand-800 sm:min-h-8 sm:text-[13px]">
            <ShieldCheck className="size-3.5 shrink-0 text-brand-600 sm:size-4" aria-hidden="true" />
            {["ABDM & PM-JAY Ready", ...regionNames].join(" · ")}
          </p>

          <h1
            id="hero-heading"
            className="mt-3 text-[30px] leading-[1.12] font-bold sm:mt-5 sm:text-5xl lg:text-[clamp(2.75rem,3.2vw+0.6rem,3.5rem)] lg:leading-[1.06]"
          >
            One platform for your <span className="text-brand-600">entire hospital.</span>
          </h1>

          <p className="mt-2 max-w-md text-sm leading-snug text-slate-600 sm:mt-5 sm:text-lg sm:leading-relaxed">
            OPD, IPD, Billing, Lab, Radiology, Pharmacy and ABHA — unified on a single patient record.
          </p>

          <div className="mt-4 flex w-full flex-col gap-2.5 sm:mt-7 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3 lg:justify-start">
            <Link href={BOOK_DEMO_HREF} className={cn(btn.base, btn.brand, btn.lg, "group")}>
              Book Live Demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <WatchWalkthroughButton />
          </div>

          <p className="text-sm text-slate-600 sm:mt-2">
            Or call directly:{" "}
            <a
              href={`tel:${primaryPhone.e164}`}
              className="inline-flex min-h-[44px] items-center font-semibold text-ink-950 tabular-nums underline decoration-slate-300 underline-offset-4 hover:decoration-ink-950"
            >
              {primaryPhone.display}
            </a>
          </p>
        </div>

        <HealthTechVisual className="mx-auto max-w-[37rem] lg:max-w-none" />
      </div>
    </section>
  );
}
