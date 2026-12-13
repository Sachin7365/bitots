import { iconFor } from "@/lib/moduleIcons";

/**
 * One colour per Bitots module, keyed by the module ids in MODULE_OPTIONS (src/lib/leads.js).
 * Used by the testimonial module badges, so a module keeps the same colour
 * wherever it is tagged. Text uses -800 shades on -50 fills for contrast; icons use -700.
 */
export const MODULE_TONES = {
  HIMS: { short: "HIMS", href: "/products/hims", badge: "bg-blue-50 text-blue-900 ring-blue-200", icon: "text-blue-700" },
  LIMS: { short: "LIMS", href: "/products/lims", badge: "bg-teal-50 text-teal-900 ring-teal-200", icon: "text-teal-700" },
  RIS: { short: "RIS", href: "/products/ris", badge: "bg-indigo-50 text-indigo-900 ring-indigo-200", icon: "text-indigo-700" },
  Pharmacy: { short: "Pharmacy", href: "/products/pharmacy", badge: "bg-emerald-50 text-emerald-900 ring-emerald-200", icon: "text-emerald-700" },
  "ABDM/ABHA": { short: "ABDM", href: "/solutions/abdm-integration", badge: "bg-sky-50 text-sky-900 ring-sky-200", icon: "text-sky-700" },
  "Ayushman Bharat": { short: "PM-JAY", href: "/solutions/ayushman-bharat", badge: "bg-orange-50 text-orange-900 ring-orange-200", icon: "text-orange-700" },
};

/** Tone + icon for a module id; unknown ids fall back to a neutral slate badge. */
export function moduleTone(id) {
  const t = MODULE_TONES[id];
  if (!t) return { short: id, href: null, badge: "bg-slate-50 text-slate-800 ring-slate-200", icon: "text-slate-600", Icon: iconFor(null) };
  return { ...t, Icon: iconFor(t.href) };
}
