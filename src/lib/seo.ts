import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://amaldalegal.pages.dev"
).replace(/\/$/, "");

export const SITE_NAME = "AMALDA Legal";

export const AUTHOR = {
  name: "Osman Ahmed Khan",
  jobTitle: "Founder & Principal Systems Architect",
  email: "osmanahkhan@gmail.com",
  portfolio: "https://osmankhan.pages.dev",
  github: "https://github.com/OsmanAhmedKhan",
  linkedin: "https://linkedin.com/in/osman-ahmedkhan",
  kofi: "https://ko-fi.com/osmanahmedkhan",
  sameAs: [
    "https://osmankhan.pages.dev",
    "https://github.com/OsmanAhmedKhan",
    "https://linkedin.com/in/osman-ahmedkhan",
    "https://ko-fi.com/osmanahmedkhan",
  ],
};

export const CORE_KEYWORDS = [
  "AMALDA Legal",
  "AI contract review",
  "legal document analysis",
  "contract risk analysis software",
  "automated redlining",
  "multi-agent legal AI",
  "NDA risk audit",
  "MSA contract analyzer",
  "explainable legal AI",
  "private legal document vault",
  "Osman Ahmed Khan",
  "Osman Ahmed Khan AI",
  "Osman Ahmed Khan AMALDA Legal",
];

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = path === "/" ? SITE_URL : `${SITE_URL}${path}`;

  return {
    title,
    description,
    keywords: [...CORE_KEYWORDS, ...keywords],
    authors: [{ name: AUTHOR.name, url: AUTHOR.portfolio }],
    creator: AUTHOR.name,
    publisher: SITE_NAME,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [
        {
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${title} — ${SITE_NAME} by ${AUTHOR.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      creator: AUTHOR.name,
      images: [`${SITE_URL}/twitter-image`],
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}

export function getGlobalJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${AUTHOR.portfolio}/#person`,
        name: AUTHOR.name,
        url: AUTHOR.portfolio,
        email: `mailto:${AUTHOR.email}`,
        jobTitle: AUTHOR.jobTitle,
        description:
          "Software Developer, Cloud Systems Architect, and AI/ML Engineer. Creator and sole architect of AMALDA Legal.",
        sameAs: AUTHOR.sameAs,
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/opengraph-image`,
        },
        founder: { "@id": `${AUTHOR.portfolio}/#person` },
        email: `mailto:${AUTHOR.email}`,
        sameAs: [AUTHOR.portfolio, AUTHOR.github, AUTHOR.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          "Enterprise multi-agent legal document analysis, risk auditing, word-level redlines, and verifiable page citations engineered by Osman Ahmed Khan.",
        publisher: { "@id": `${SITE_URL}/#organization` },
        author: { "@id": `${AUTHOR.portfolio}/#person` },
        inLanguage: "en-US",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: SITE_NAME,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "LegalTech & Contract Review",
        operatingSystem: "Web",
        url: SITE_URL,
        creator: { "@id": `${AUTHOR.portfolio}/#person` },
        author: { "@id": `${AUTHOR.portfolio}/#person` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        description:
          "Private AI contract review workspace featuring multi-agent risk auditing, Explainable AI (XAI) diagnostics, word-level redlines, clickable page citations, and executive legal memo exports.",
        featureList: [
          "Multi-Agent Contract Risk Auditing",
          "Word-Level Tracked Redlines",
          "Clickable Source Page Citations",
          "Private Isolated Document Vault with Full Delete Control",
          "Universal Format Support (PDF, DOCX, XLSX, PPTX, TXT, Images)",
          "Executive Legal Memo Export (PDF & HTML)",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
    ],
  };
}

export function getBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}
