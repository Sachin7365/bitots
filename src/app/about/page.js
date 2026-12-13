import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import FinalCTA from "@/components/sections/FinalCTA";
import RegionsSection from "@/components/sections/RegionsSection";
import JsonLd from "@/components/seo/JsonLd";
import HeadingAside from "@/components/ui/HeadingAside";
import PageHeader from "@/components/ui/PageHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

const title = "About Bitots — Hospital Software Built for Indian Hospitals";
const description =
  "Why Bitots builds unified HIMS, LIMS, RIS, pharmacy, ABDM/ABHA and Ayushman Bharat software for Indian hospitals, nursing homes, clinics and labs — with on-site teams in Mumbai, Noida and Bihar.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/about",
  keywords: [
    "about Bitots",
    siteConfig.legalName,
    "hospital software company India",
    "HIMS company Mumbai",
    "hospital software Noida",
    "hospital software Bihar",
    "ABDM compliant hospital software",
  ],
});

const products = [
  {
    name: "HIMS",
    href: "/products/hims",
    body: "OPD registration and queues, IPD and bed management, doctor and nurse charting, discharge summaries, and a central billing ledger for advances, installments and refunds.",
  },
  {
    name: "LIMS",
    href: "/products/lims",
    body: "Barcoded sample tracking from collection to verification, reference ranges and flags, and reports delivered as signed PDFs or on WhatsApp.",
  },
  {
    name: "RIS",
    href: "/products/ris",
    body: "Radiology worklists for X-ray, USG, CT and MRI, report templates with radiologist sign-off, scan-to-report time tracking, and reports on WhatsApp with a QR link.",
  },
  {
    name: "Pharmacy",
    href: "/products/pharmacy",
    body: "Batch-wise GST billing, near-expiry alerts, supplier returns and ward indenting, all tied to the same patient and bill.",
  },
  {
    name: "ABDM / ABHA",
    href: "/solutions/abdm-integration",
    body: "ABHA creation and verification, Scan & Share tokens, care-context linking and consent-based record sharing across milestones M1, M2 and M3.",
  },
  {
    name: "Ayushman Bharat",
    href: "/solutions/ayushman-bharat",
    body: "PM-JAY package billing, beneficiary verification, pre-auth documents and claim data structured for NHCX — prepared from the IPD bill.",
  },
];

const standards = [
  {
    title: "ABDM readiness, M1 to M3",
    body: "ABHA, care-context linking and consent flows are part of the core product, not a separate add-on.",
  },
  {
    title: "Access and consent discipline",
    body: "Role-based access means each person sees only what their job needs. Sensitive actions are written to an audit log, and health records leave the hospital only with the patient's consent.",
  },
  {
    title: "Money that can be traced",
    body: "Discounts and refunds carry a reason and an approver, and cancelled bills keep their history. An owner can follow any rupee back to the counter and the user.",
  },
  {
    title: "No vendor lock-in",
    body: "Your patient, billing and lab data belongs to your hospital. We will hand it over in standard formats if you ever decide to move on.",
  },
  {
    title: "Runs on what you already have",
    body: "Bitots works in the browser on ordinary hospital PCs and prints on the 80mm thermal and A4/A5 printers already at your counters.",
  },
  {
    title: "Support you can reach",
    body: "A real team on the phone, and people on the ground in Mumbai, Noida and Bihar for installation, training and follow-up visits.",
  },
];

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: title,
  description,
  url: `${siteConfig.siteUrl}/about`,
  about: { "@id": `${siteConfig.siteUrl}/#organization` },
};

function Facts() {
  const facts = [
    { label: "Company", value: siteConfig.legalName },
    { label: "What we build", value: "HIMS · LIMS · RIS · Pharmacy" },
    { label: "Standards", value: "ABDM M1–M3 · PM-JAY · NHCX · GST" },
    { label: "On the ground", value: "Mumbai · Noida · Bihar" },
  ];
  return (
    <dl className="divide-y divide-slate-200 border-y border-slate-200">
      {facts.map((f) => (
        <div key={f.label} className="flex flex-col gap-0.5 py-3.5">
          <dt className="text-[13px] text-slate-500">{f.label}</dt>
          <dd className="font-medium text-ink-950">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <PageHeader
        crumb="About"
        title="We build hospital software for the way Indian hospitals actually run."
        lead={`${siteConfig.legalName} makes one system for the reception desk, the wards, the lab, radiology, the pharmacy and the accounts office — for hospitals, nursing homes, clinics and diagnostic labs across India.`}
        aside={<Facts />}
      />

      {/* Story */}
      <section aria-labelledby="story-heading" className="section-y bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <SectionHeading id="story-heading" eyebrow="Why Bitots" title="One record instead of five systems" />
          <Reveal className="space-y-5 text-[17px] leading-relaxed text-slate-600">
            <p>
              Walk into most hospitals and you will find a billing program at reception, separate software in the lab, a
              pharmacy system that doesn&apos;t talk to either, and registers or spreadsheets filling the gaps. Every
              hand-off between them is a place where a charge goes missing or a report gets typed twice.
            </p>
            <p>
              ABDM and Ayushman Bharat raised the bar further. Hospitals now need ABHA-linked records, consent-based
              sharing and digital PM-JAY claims — work that is hard to do well when patient data is spread across
              systems.
            </p>
            <p>
              Bitots puts OPD, IPD, billing, lab and pharmacy on a single patient record, with ABDM and PM-JAY built into
              the same screens staff already use. We design for Indian front desks, nursing stations and pharmacy
              counters: short forms, familiar print formats, and an owner who can see the day&apos;s numbers from a phone.
            </p>
          </Reveal>
        </div>
      </section>

      {/* What we build */}
      <section aria-labelledby="build-heading" className="section-y border-y border-slate-200 bg-surface">
        <div className="container-page">
          <SectionHeading
            id="build-heading"
            eyebrow="What we build"
            title="Six parts, one patient record"
            lead="Each module works on its own, and all of them share the same UHID, the same bill and the same audit trail."
            aside={
              <HeadingAside
                links={[
                  { href: "/#live-demo", label: "Try them in the product tour" },
                  { href: "/#suite", label: "Pick modules for your facility" },
                ]}
              >
                Start with the modules you run today and add the rest later, without moving data between systems.
              </HeadingAside>
            }
          />
          <ol className="mt-12 border-t border-slate-200">
            {products.map((p, i) => (
              <Reveal
                as="li"
                key={p.name}
                className="grid gap-x-8 gap-y-2 border-b border-slate-200 py-6 md:grid-cols-[3rem_14rem_minmax(0,1fr)]"
              >
                <span className="font-mono text-sm tabular-nums text-ink-400" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-lg font-semibold">
                  <Link href={p.href} className="underline decoration-brand-600 decoration-2 underline-offset-4 hover:decoration-ink-950">
                    {p.name}
                  </Link>
                </h3>
                <p className="leading-relaxed text-slate-600">{p.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <RegionsSection
        eyebrow="Where we operate"
        title="Active implementations in Mumbai, Noida and Bihar"
        lead="In these three regions our team works with hospitals in person — installation, staff training at the hospital and follow-up visits. Anywhere else in India, we onboard remotely with the same team."
      />

      {/* Standards */}
      <section aria-labelledby="standards-heading" className="section-y border-t border-slate-200 bg-white">
        <div className="container-page">
          <SectionHeading
            id="standards-heading"
            eyebrow="Engineering & compliance"
            title="The standards we hold ourselves to"
            lead="Principles that shape how Bitots is built and how we work with hospitals."
            aside={
              <HeadingAside
                links={[
                  { href: "/solutions/abdm-integration", label: "ABDM integration" },
                  { href: "/solutions/ayushman-bharat", label: "Ayushman Bharat (PM-JAY)" },
                ]}
              >
                How these principles apply to the national health programmes:
              </HeadingAside>
            }
          />
          <div className="mt-12 grid border-t border-l border-slate-200 sm:grid-cols-2 lg:grid-cols-3">
            {standards.map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) * 0.05} className="border-r border-b border-slate-200 p-6 sm:p-8">
                <p className="font-mono text-xs tabular-nums text-slate-400">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-lg font-semibold leading-snug">{s.title}</h3>
                <p className="mt-2.5 leading-relaxed text-slate-600">{s.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA
        title="See whether Bitots fits your hospital"
        lead="Book a 30-minute demo, or call the team directly. We'll show you Bitots with your own departments and tell you plainly what it does and doesn't do."
        headingId="about-cta-heading"
      />
    </>
  );
}
