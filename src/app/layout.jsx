import { headers } from "next/headers";
import { SiteStructuredData } from "../seo/jsonld.jsx";
import { SITE_URL } from "../weard/routes.js";
import "../styles.css";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WEARD Management | Creator Talent & Influencer Marketing",
    template: "%s",
  },
  description: "WEARD Management represents culture-moving creators and delivers influencer marketing campaigns for brands across the UK, Asia and APAC.",
  applicationName: "WEARD Management",
  keywords: [
    "creator talent management",
    "influencer marketing agency UK",
    "diverse creators agency",
    "Asian influencers UK",
    "British Asian creators",
    "multicultural influencer talent",
    "cross-border influencer marketing",
    "APAC influencer marketing",
  ],
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  referrer: "strict-origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: "#0a0a0a",
};

export default async function RootLayout({ children }) {
  const requestHeaders = await headers();
  const htmlLang = requestHeaders.get("x-weard-html-lang") || "en-GB";
  return (
    <html lang={htmlLang}>
      <body className="min-h-screen bg-white text-neutral-900">
        <SiteStructuredData />
        {children}
      </body>
    </html>
  );
}
