import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import Logo from "@/components/ui/Logo";
import SocialLinks from "@/components/ui/SocialLinks";
import { BOOK_DEMO_HREF, locationLinks, productLinks, siteConfig, solutionLinks, whatsappLink } from "@/lib/siteConfig";

const products = [
  ...productLinks.map((l) => ({ href: l.href, label: `Bitots ${l.label}` })),
  { href: "/#screens", label: "Product screenshots" },
  { href: "/#live-demo", label: "Interactive product tour" },
];

const solutions = solutionLinks.map((l) => ({ href: l.href, label: l.label }));
const locations = locationLinks.map((l) => ({ href: l.href, label: `Hospital software in ${l.label}` }));

const company = [
  { href: "/about", label: "About Bitots" },
  { href: "/contact", label: "Contact" },
  { href: "/#compare", label: "Compare" },
  { href: "/#faq", label: "FAQ" },
  { href: BOOK_DEMO_HREF, label: "Book a live demo" },
];

function LinkList({ links }) {
  return (
    <ul className="space-y-2.5 text-sm">
      {links.map((l) => (
        <li key={l.href + l.label}>
          <Link href={l.href} className="hover:text-ink-950 decoration-brand-600 decoration-2 underline-offset-4 hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Column({ title, children }) {
  return (
    <div>
      <h2 className="eyebrow font-sans text-slate-500">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-surface">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr_1.1fr]">
        <div>
          {/* <Logo /> */}
          <h3 className="font-bold text-black text-lg">Bitots  Pvt. Ltd.</h3>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Hospital management software for Indian hospitals, nursing homes, clinics and diagnostic labs.
          </p>
          <p className="mt-6 text-xs font-medium text-slate-500">On-ground teams in</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-950">
            {siteConfig.regions.map((r) => (
              <li key={r.id}>
                <Link href={r.href} className="decoration-brand-600 decoration-2 underline-offset-4 hover:underline">
                  <span className="font-semibold">{r.city}</span> <span className="text-slate-500">· {r.state}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Column title="Products">
          <LinkList links={products} />
        </Column>

        <div className="space-y-10">
          <Column title="Solutions">
            <LinkList links={solutions} />
          </Column>
          <Column title="Locations">
            <LinkList links={locations} />
          </Column>
        </div>

        <Column title="Company">
          <LinkList links={company} />
        </Column>

        <Column title="Talk to us">
          <ul className="space-y-2.5 text-sm">
            {siteConfig.phones.map((p) => (
              <li key={p.e164}>
                <a href={`tel:${p.e164}`} className="font-medium tabular-nums text-ink-950 decoration-brand-600 decoration-2 underline-offset-4 hover:underline">
                  {p.display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${siteConfig.email}`} className="font-medium text-ink-950 decoration-brand-600 decoration-2 underline-offset-4 hover:underline">
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-emerald-800 hover:underline"
              >
                <FaWhatsapp className="size-5 shrink-0" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </li>
          </ul>
          <SocialLinks className="mt-4" />
        </Column>
      </div>

      <div className="border-t border-slate-200">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.legalName} All rights reserved.
          </p>
          <p>ABDM, ABHA, PM-JAY and NHCX are programmes of the National Health Authority, Government of India.</p>
        </div>
      </div>
    </footer>
  );
}
