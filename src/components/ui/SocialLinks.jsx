import { FaFacebook, FaLinkedin } from "react-icons/fa";
import { siteConfig } from "@/lib/siteConfig";
import { cn } from "@/lib/ui";

const PROFILES = [
  { key: "linkedin", label: "Bitots on LinkedIn", icon: FaLinkedin },
  { key: "facebook", label: "Bitots on Facebook", icon: FaFacebook },
];

/** Official Bitots profiles as 44px icon links (footer and /contact). URLs come from siteConfig.socialLinks. */
export default function SocialLinks({ className }) {
  return (
    <ul className={cn("flex gap-2", className)}>
      {PROFILES.map(({ key, label, icon: Icon }) => (
        <li key={key}>
          <a
            href={siteConfig.socialLinks[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="inline-flex size-11 items-center justify-center rounded-md border border-slate-200 bg-white text-ink-950 transition-colors hover:border-brand-600 hover:text-brand-700"
          >
            <Icon className="size-5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
