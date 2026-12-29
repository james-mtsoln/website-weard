import createNextIntlPlugin from "next-intl/plugin";

const isDev = process.env.NODE_ENV !== "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' mailto:",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://assets.apollo.io https://js-eu1.hs-scripts.com`,
  `connect-src 'self'${isDev ? " ws: wss:" : ""} https://formspree.io https://*.hubspot.com https://*.hubapi.com https://assets.apollo.io`,
  "img-src 'self' data: blob: https://weardmgmt.com https://flagcdn.com https://*.hubspot.com https://*.apollo.io",
  "media-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 80],
  },
  async headers() {
    const mediaCache = [
      { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
    ];
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/media/:path*", headers: mediaCache },
      { source: "/assets/:path*", headers: mediaCache },
      { source: "/og/:path*", headers: mediaCache },
    ];
  },
  async redirects() {
    return [
      { source: "/asaincy", destination: "/asiancy", permanent: true },
      { source: "/creators/jno-pwr", destination: "/creators/jno-pwnr", permanent: true },
      { source: "/creators/i-m-hungry-in-london", destination: "/creators/imhungryinlondon", permanent: true },
      { source: "/influencer-marketing-agency", destination: "/asiancy", permanent: true },
      { source: "/apac-influencer-marketing", destination: "/asiancy", permanent: true },
      { source: "/asia-to-uk-influencer-marketing", destination: "/asiancy", permanent: true },
      { source: "/diverse-creators", destination: "/asiancy", permanent: true },
      { source: "/asian-influencers-uk", destination: "/asiancy", permanent: true },
      { source: "/cultural-campaign-creators", destination: "/asiancy", permanent: true },
      { source: "/brands", destination: "/asiancy", permanent: true },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.js");

export default withNextIntl(nextConfig);
