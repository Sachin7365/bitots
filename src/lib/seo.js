import { siteConfig } from "@/lib/siteConfig";

const ORG_ID = `${siteConfig.siteUrl}/#organization`;

/** Complete per-page metadata (title, description, keywords, canonical, Open Graph, Twitter). */
export function pageMetadata({ title, description, path, keywords = [] }) {
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: path,
      siteName: siteConfig.brandName,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${siteConfig.siteUrl}${it.path}`,
    })),
  };
}

/** FAQPage from the same array the visible accordion renders, so the two can never drift apart. */
export function faqJsonLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** Bitots as provider, with both phone numbers and the email as contact points. No ratings or reviews. */
function provider() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.brandName,
    legalName: siteConfig.legalName,
    url: siteConfig.siteUrl,
    logo: `${siteConfig.siteUrl}${siteConfig.logo.src}`,
    email: siteConfig.email,
    telephone: siteConfig.phones.map((p) => p.e164),
    contactPoint: siteConfig.phones.map((p) => ({
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: p.e164,
      email: siteConfig.email,
    })),
  };
}

const INDIA = { "@type": "Country", name: "India" };

/** SoftwareApplication for a product page (HIMS, LIMS, Pharmacy). */
export function softwareJsonLd({ name, description, path, subCategory, features, screenshots = [] }) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${siteConfig.siteUrl}${path}#software`,
    name,
    description,
    url: `${siteConfig.siteUrl}${path}`,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: subCategory,
    operatingSystem: "Web browser",
    inLanguage: "en-IN",
    featureList: features,
    publisher: provider(),
    areaServed: INDIA,
    ...(screenshots.length
      ? {
          screenshot: screenshots.map((s) => ({
            "@type": "ImageObject",
            url: `${siteConfig.siteUrl}${s.image.src}`,
            width: s.image.width,
            height: s.image.height,
            caption: s.alt,
          })),
        }
      : {}),
  };
}

/**
 * Service for solution and location pages. `areaServed` defaults to India; location pages pass their
 * cities. A Service (not LocalBusiness) because we publish no street address — none is invented.
 */
export function serviceJsonLd({ name, description, path, serviceType, areaServed = [INDIA], audience }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteConfig.siteUrl}${path}#service`,
    name,
    description,
    url: `${siteConfig.siteUrl}${path}`,
    serviceType,
    provider: provider(),
    areaServed,
    ...(audience ? { audience: { "@type": "BusinessAudience", audienceType: audience } } : {}),
    availableChannel: {
      "@type": "ServiceChannel",
      servicePhone: siteConfig.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.e164 })),
      serviceUrl: `${siteConfig.siteUrl}${path}#book-demo`,
    },
  };
}
