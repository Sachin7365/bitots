/**
 * Canonical origin for metadataBase, canonical URLs, the sitemap, robots.txt and JSON-LD.
 * Set NEXT_PUBLIC_SITE_URL in the hosting environment (see .env.example); it is read at build time.
 * Trailing slashes are trimmed so `${siteUrl}/path` never doubles them.
 */
const DEFAULT_SITE_URL = "https://bitots.com";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL).replace(/\/+$/, "");
if (!/^https?:\/\/[^/\s]+$/.test(SITE_URL)) {
  throw new Error(`NEXT_PUBLIC_SITE_URL must be an origin like https://bitots.com (got "${SITE_URL}")`);
}

/**
 * Central site + contact configuration. Every CTA, JSON-LD block, navbar and footer reads from here.
 */
export const siteConfig = {
  brandName: "Bitots", // short UI labels, og:site_name and JSON-LD `name`
  legalName: "Bitots Pvt. Ltd.", // registered entity: footer legal line, /about, /contact and JSON-LD `legalName`
  productName: "Bitots HIMS",
  description:
    "Bitots HIMS is hospital management software for Indian hospitals, nursing homes, clinics, diagnostic labs and imaging centres — OPD, IPD, central billing, pathology lab (LIMS), radiology (RIS), pharmacy, ABDM/ABHA and Ayushman Bharat PM-JAY / NHCX in one system. On-ground support in Mumbai, Noida and Bihar.",
  siteUrl: SITE_URL,

  logo: {
    src: "/bitots-logo.jpeg",
    width: 1080,
    height: 1085,
    alt: "Bitots logo",
  },

  phones: [
    { label: "Primary", display: "+91 8796872664", e164: "+918796872664" },
    { label: "Alternate", display: "+91 7367933474", e164: "+917367933474" },
  ],
  whatsappNumber: "918796872664", // digits only, country code first (wa.me links)
  // The only address shown publicly. Demo requests go to a separate inbox, set server-side (see api/demo-request).
  email: "info@bitots.com",

  // Official profiles: SocialLinks (footer, /contact) and `sameAs` in the Organization JSON-LD.
  socialLinks: {
    linkedin: "https://www.linkedin.com/company/bitots/",
    facebook: "https://www.facebook.com/share/1FPVhDPy3e/",
  },

  // Only what we can stand behind: where the team implements and supports hospitals on the ground.
  regions: [
    {
      id: "mumbai",
      href: "/locations/mumbai",
      schemaName: "Mumbai, Maharashtra",
      city: "Mumbai",
      state: "Maharashtra",
      schemaType: "City",
      coverage: "Mumbai, Maharashtra",
      areas: "Mumbai · Navi Mumbai · Thane",
      lonLat: [72.88, 19.08], // map pin (ServiceCoverageMap)
      note: "On-site implementation, staff training and support.",
    },
    {
      id: "noida",
      href: "/locations/noida",
      schemaName: "Noida, Uttar Pradesh",
      city: "Noida",
      state: "Delhi NCR / Uttar Pradesh",
      schemaType: "City",
      coverage: "Noida, Delhi NCR / Uttar Pradesh",
      areas: "Noida · Greater Noida · Ghaziabad",
      lonLat: [77.39, 28.54],
      note: "On-site implementation, staff training and support.",
    },
    {
      id: "bihar",
      href: "/locations/bihar",
      schemaName: "Bihar",
      city: "Bihar",
      state: "Patna & across the state",
      schemaType: "State",
      coverage: "Patna and across Bihar",
      areas: "Patna · Muzaffarpur · Gaya · Vaishali and districts",
      lonLat: [85.14, 25.59], // pinned at Patna
      note: "On-site implementation, staff training and support.",
    },
  ],

  // Static dates (Cache Components forbids reading the clock during prerender)
  lastUpdated: "2026-12-13",
  copyrightYear: 2026,

  defaultWhatsAppMessage: "Hi Bitots team, I'd like to know more about Bitots HIMS for our hospital.",

  /**
   * Homepage product walkthrough (DemoVideoSection). `externalUrl` wins when set: a YouTube or Vimeo
   * link plays in an embed, any other URL (e.g. Cloudinary .mp4) plays in the native player. Empty ->
   * `localSrc` from /public. `posterSrc` is optional; without it the frame shows the real dashboard screen.
   * `duration` and the chapter times match the current public/videos/bitots-demo.mp4 (2 min 27 s):
   * update them whenever the video is replaced.
   */
  demoVideo: {
    localSrc: "/videos/bitots-demo.mp4",
    externalUrl: "",
    posterSrc: "",
    duration: "02:27",
    title: "Bitots HIMS · Live Software Walkthrough",
    chapters: [
      { at: 44, title: "Owner dashboard", body: "Registrations, collections, pending dues and day-wise revenue trends." },
      { at: 55, title: "Registration, ABHA & OPD", body: "Patient registration with ABHA, visit history and the doctor's OPD consultation." },
      { at: 94, title: "IPD wards & discharges", body: "Admission requests, wards, rooms and beds, admitted patients and discharge." },
      { at: 112, title: "Billing, pharmacy & roles", body: "Pending, paid and refunded bills, the pharmacy, and role-based staff access." },
    ],
  },
};

export const primaryPhone = siteConfig.phones[0];
export const regionNames = siteConfig.regions.map((r) => r.city); // ["Mumbai", "Noida", "Bihar"]

/** Build a wa.me link with an optional pre-filled message. */
export function whatsappLink(message = siteConfig.defaultWhatsAppMessage) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ── Page catalogue: navbar menus, footer columns and cross-links all read these lists. ── */

export const productLinks = [
  { href: "/products/hims", label: "HIMS", description: "OPD, IPD, billing, vitals and discharge" },
  { href: "/products/lims", label: "LIMS", description: "Samples, barcodes, approvals and reports" },
  { href: "/products/ris", label: "RIS", description: "Radiology worklists, reporting and sign-off" },
  { href: "/products/pharmacy", label: "Pharmacy", description: "Batches, expiry alerts, GST and ward indents" },
];

export const solutionLinks = [
  { href: "/solutions/abdm-integration", label: "ABDM & ABHA", description: "M1–M3, Scan & Share, HFR and HPR" },
  { href: "/solutions/ayushman-bharat", label: "Ayushman Bharat", description: "PM-JAY packages and NHCX claim data" },
];

export const locationLinks = [
  { href: "/locations/mumbai", label: "Mumbai", description: "Mumbai, Navi Mumbai and Thane" },
  { href: "/locations/noida", label: "Noida", description: "Noida, Greater Noida and Ghaziabad" },
  { href: "/locations/bihar", label: "Bihar", description: "Patna, Muzaffarpur, Gaya, Bhagalpur, Vaishali" },
];

/** Primary navigation: three menus plus two plain links. Hash links are root-relative so they work site-wide. */
export const navMenu = [
  {
    id: "products",
    label: "Products",
    items: productLinks,
    footer: { href: "/#live-demo", label: "Try the interactive product tour" },
  },
  { id: "solutions", label: "Solutions", items: solutionLinks },
  { id: "locations", label: "Locations", items: locationLinks },
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
];

export const BOOK_DEMO_HREF = "/#book-demo";
