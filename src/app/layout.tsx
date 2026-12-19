import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "@/providers/query-provider";
import { JsonLd } from "@/components/seo/JsonLd";
import ZoomLock from "@/components/ZoomLock";
import { AUTHOR, CORE_KEYWORDS, SITE_NAME, SITE_URL, getGlobalJsonLd } from "@/lib/seo";

const CookieConsentGate = dynamic(() => import("@/components/CookieConsentGate"));

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  preload: true,
});

const GA_MEASUREMENT_ID = "G-T57YYP2JR3";
const GTM_CONTAINER_ID = "GTM-W4CZ54LL";
const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  "JJB24NagXojUdRzl_Wk1bmJiuv2UoWj3DMttGmOlY84";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AMALDA Legal | Enterprise AI Contract Review & Risk Analysis",
    template: "%s | AMALDA Legal",
  },
  description:
    "AMALDA Legal is an enterprise multi-agent contract review workspace engineered by Osman Ahmed Khan. Detect hidden liabilities, inspect word-level redlines, and verify every finding with clickable page citations.",
  keywords: CORE_KEYWORDS,
  authors: [{ name: AUTHOR.name, url: AUTHOR.portfolio }],
  creator: AUTHOR.name,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  category: "Legal Technology",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "AMALDA Legal | Enterprise AI Contract Review & Risk Analysis",
    description:
      "Multi-agent legal document analysis, word-level redlines, and verifiable page citations engineered by Osman Ahmed Khan.",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "AMALDA Legal — Defensible Legal Intelligence by Osman Ahmed Khan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AMALDA Legal | Enterprise AI Contract Review & Risk Analysis",
    description:
      "Multi-agent legal document analysis, word-level redlines, and verifiable page citations engineered by Osman Ahmed Khan.",
    creator: AUTHOR.name,
    images: [`${SITE_URL}/twitter-image`],
  },
  robots: {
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
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <head>
        {/* Google Tag Manager */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');`,
          }}
        />
        {/* Google Analytics (gtag.js) */}
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[#EBEBEF] min-h-[100dvh] w-full">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <ZoomLock />
        <JsonLd data={getGlobalJsonLd()} />
        <ReactQueryProvider>
          {children}
          <CookieConsentGate />
        </ReactQueryProvider>
      </body>
    </html>
  );
}
