import { FaWhatsapp } from "react-icons/fa";
import { whatsappLink } from "@/lib/siteConfig";

/**
 * Floating WhatsApp shortcut for tablets and desktops. Phones already get WhatsApp in the sticky
 * MobileCTABar, so the button is hidden below `md` instead of stacking a second one over that bar.
 * Number and message come from siteConfig (the only place contact details live).
 */
export default function WhatsAppButton() {
  return (
    <a
      href={whatsappLink("Hi Bitots team, I'd like a demo of Bitots for our hospital / clinic / pharmacy.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Bitots on WhatsApp (opens in a new tab)"
      title="Chat on WhatsApp"
      className="fixed right-5 bottom-11 z-40 hidden size-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-[0_8px_24px_-8px_rgb(1_0_42/0.45)] ring-4 ring-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 md:flex"
    >
      <FaWhatsapp className="size-7" aria-hidden="true" />
    </a>
  );
}
