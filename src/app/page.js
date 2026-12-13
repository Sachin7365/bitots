import Hero from "@/components/sections/Hero";
import TrustStrip from "@/components/sections/TrustStrip";
import ProductScreens from "@/components/sections/ProductScreens";
import DemoSection from "@/components/sections/DemoSection";
import DemoVideoSection from "@/components/DemoVideoSection";
import SuiteSection from "@/components/sections/SuiteSection";
import BenefitsSection from "@/components/sections/BenefitsSection";
import ComparisonSection from "@/components/sections/ComparisonSection";
import BookDemoSection from "@/components/sections/BookDemoSection";
import FAQSection from "@/components/sections/FAQSection";
import ImplementationTracker from "@/components/sections/ImplementationTracker";
import RegionsSection from "@/components/sections/RegionsSection";
import FinalCTA from "@/components/sections/FinalCTA";
import TestimonialsSection from "@/components/TestimonialsSection";
import JsonLd from "@/components/seo/JsonLd";
import { FAQS } from "@/data/faqs";
import { SCREENS } from "@/data/screenshots";
import { siteConfig } from "@/lib/siteConfig";

const title = "Bitots HIMS — Hospital Management Software for India";
const description =
  "Hospital management software for OPD, IPD, central billing, pathology lab (LIMS), radiology (RIS) and pharmacy. ABDM M1–M3 and ABHA, PM-JAY and NHCX claims, 80mm thermal and A5 printing. On-site onboarding in Mumbai, Noida and Bihar — try the product tour or book a live demo.";

export const metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "hospital management software",
    "hospital management software India",
    "HIMS software",
    "hospital information management system",
    "ABDM compliant HMS",
    "ABHA integration software",
    "PM-JAY hospital software",
    "Ayushman Bharat hospital billing software",
    "NHCX claims software",
    "LIMS pathology lab software",
    "radiology information system",
    "RIS software India",
    "pharmacy billing software GST",
    "hospital billing software",
    "nursing home software",
    "clinic management software India",
    "hospital software Mumbai",
    "hospital software Noida",
    "hospital management software Bihar",
    "hospital software Patna",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.brandName,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteConfig.siteUrl}/#software`,
  name: siteConfig.productName,
  alternateName: "Bitots Hospital Information Management System",
  description: siteConfig.description,
  url: siteConfig.siteUrl,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Hospital Information Management System",
  operatingSystem: "Web browser, Windows, Android, iOS",
  inLanguage: "en-IN",
  publisher: { "@id": `${siteConfig.siteUrl}/#organization` },
  areaServed: [
    { "@type": "Country", name: "India" },
    ...siteConfig.regions.map((r) => ({ "@type": r.schemaType, name: r.schemaName })),
  ],
  screenshot: SCREENS.map((s) => ({
    "@type": "ImageObject",
    url: `${siteConfig.siteUrl}${s.image.src}`,
    width: s.image.width,
    height: s.image.height,
    caption: s.alt,
  })),
  audience: {
    "@type": "BusinessAudience",
    audienceType: "Hospitals, nursing homes, clinics, diagnostic labs, imaging centres and hospital pharmacies",
  },
  featureList: [
    "OPD registration and token queue",
    "ABDM M1, M2, M3 and ABHA integration with Scan & Share",
    "IPD, ward and bed management",
    "Doctor and nurse vitals charting",
    "Discharge summaries",
    "Central billing with installment and refund ledger",
    "80mm thermal and A5/A4 printing",
    "Pathology lab management (LIMS) with WhatsApp/PDF reports",
    "Radiology information system (RIS) with modality worklists and radiologist sign-off",
    "Pharmacy GST billing with batch and near-expiry alerts",
    "Ayushman Bharat PM-JAY package billing and NHCX claims readiness",
    "Owner mobile dashboard",
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Home() {
  return (
    <>
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd} />
      <Hero />
      <TrustStrip />
      <ProductScreens />
      <SuiteSection />
      <DemoVideoSection />
      <DemoSection />
      <BenefitsSection />
      <ComparisonSection />
      <RegionsSection />
      <ImplementationTracker />
      <TestimonialsSection />
      <BookDemoSection />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
