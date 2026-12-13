import Link from "next/link";
import BookDemoForm from "@/components/booking/BookDemoForm";
import ContactList from "@/components/contact/ContactList";
import JsonLd from "@/components/seo/JsonLd";
import ServiceCoverageMap from "@/components/ServiceCoverageMap";
import { Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import PageHeader from "@/components/ui/PageHeader";
import SocialLinks from "@/components/ui/SocialLinks";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { primaryPhone, siteConfig, whatsappLink } from "@/lib/siteConfig";
import { btn, cn } from "@/lib/ui";

const title = "Contact Bitots — Book a Demo or Talk to Sales & Support";
const description =
  "Call +91 8796872664 or +91 7367933474, email info@bitots.com, or message us on WhatsApp. Book a live demo of Bitots HIMS or ask a question. On-site teams in Mumbai, Noida and Bihar.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/contact",
  keywords: [
    "contact Bitots",
    "Bitots phone number",
    "hospital software demo",
    "HIMS demo India",
    "hospital software Mumbai contact",
    "hospital software Noida contact",
    "hospital software Patna contact",
  ],
});

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: title,
  description,
  url: `${siteConfig.siteUrl}/contact`,
  mainEntity: {
    "@id": `${siteConfig.siteUrl}/#organization`,
    "@type": "Organization",
    name: siteConfig.brandName,
    legalName: siteConfig.legalName,
    email: siteConfig.email,
    telephone: siteConfig.phones.map((p) => p.e164),
    contactPoint: siteConfig.phones.map((p) => ({
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: p.e164,
      email: siteConfig.email,
      areaServed: siteConfig.regions.map((r) => r.schemaName),
    })),
  },
};

/**
 * Hero aside from `lg` up: the two fastest routes as buttons, so the header's right half is not blank.
 * Phones skip it: the full contact list sits directly under the header there, and the sticky bar has WhatsApp.
 */
function QuickContact() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(1,0,42,0.05),0_12px_32px_-18px_rgba(1,0,42,0.22)]">
      <p className="text-[13px] font-semibold text-ink-950">Fastest ways to reach us</p>
      <div className="mt-4 grid gap-2.5">
        <a href={`tel:${primaryPhone.e164}`} className={cn(btn.base, btn.primary, btn.lg, "w-full")}>
          <Phone className="size-4" aria-hidden="true" />
          <span className="tabular-nums">Call {primaryPhone.display}</span>
        </a>
        <a
          href={whatsappLink("Hi Bitots team, I'm contacting you from your website. Our hospital is ")}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(btn.base, btn.whatsapp, btn.lg, "w-full")}
        >
          <FaWhatsapp className="size-5" aria-hidden="true" />
          Chat on WhatsApp
        </a>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Or email{" "}
        <a href={`mailto:${siteConfig.email}`} className="font-semibold text-ink-950 underline decoration-brand-600 decoration-2 underline-offset-4">
          {siteConfig.email}
        </a>
        , or{" "}
        <a href="#contact-form" className="font-semibold text-ink-950 underline decoration-brand-600 decoration-2 underline-offset-4">
          send the form below
        </a>
        .
      </p>
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <PageHeader
        crumb="Contact"
        title="Talk to the Bitots team"
        lead="Book a live demo, ask about pricing, or get help with an existing installation. Call, email or WhatsApp — or use the form and we'll call you back."
        aside={<QuickContact />}
        asideClassName="hidden lg:block"
      />

      <section aria-label="Contact details and form" className="section-y bg-surface">
        <div className="container-page grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="min-w-0 space-y-10">
            <div>
              <h2 className="font-sans text-[13px] font-semibold tracking-normal text-ink-950">Reach us directly</h2>
              <ContactList className="mt-3" />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <h2 className="font-sans text-[13px] font-semibold tracking-normal text-ink-950">Company</h2>
                <p className="mt-2 text-lg font-semibold text-ink-950">{siteConfig.legalName}</p>
                <p className="mt-0.5 text-sm text-slate-600">Follow us on LinkedIn and Facebook.</p>
              </div>
              <SocialLinks />
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold">Quickest reply: WhatsApp</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">
                Send a message to <span className="font-medium tabular-nums text-ink-950">+91 8796872664</span> with your
                hospital name and city, and the team will get back to you.
              </p>
              <a
                href={whatsappLink("Hi Bitots team, I'm contacting you from your website. Our hospital is ")}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(btn.base, btn.whatsapp, btn.md, "mt-4")}
              >
                <FaWhatsapp className="size-5" aria-hidden="true" />
                Start WhatsApp chat
              </a>
            </div>

            <div>
              <h2 className="font-sans text-[13px] font-semibold tracking-normal text-ink-950">Service coverage</h2>
              <ServiceCoverageMap className="mt-3" />
              <ul className="mt-4 border-t border-slate-200">
                {siteConfig.regions.map((r) => (
                  <li key={r.id} className="flex items-baseline justify-between gap-4 border-b border-slate-200 py-3">
                    <Link href={r.href} className="font-semibold text-ink-950 hover:underline">
                      {r.city}
                    </Link>
                    <span className="text-right text-sm text-slate-500">{r.state}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-slate-500">
                On-site installation and training in these regions; remote onboarding everywhere else in India.
              </p>
            </div>
          </div>

          <div id="contact-form" className="min-w-0">
            <h2 className="sr-only">Send us a message</h2>
            <BookDemoForm allowModeSwitch />
          </div>
        </div>
      </section>
    </>
  );
}
