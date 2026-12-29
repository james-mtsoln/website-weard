import { createRequire } from "node:module";
import { ASIANCY_COPY } from "../weard/asiancy-i18n.js";
import { SITE_URL, localizedPath } from "../weard/routes.js";
import { getTextTranslations } from "../i18n/translations/index.js";
import { translateWithMap } from "../i18n/translate.js";

const require = createRequire(import.meta.url);
const creatorShare = require("../weard/creator-share.json");
const rosterStats = require("../weard/roster-stats.json");

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const absolute = (path) => new URL(path, SITE_URL).href;
const tr = (locale, value) => locale === "en" ? value : translateWithMap(value, getTextTranslations(locale));

export const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "WEARD Management",
  legalName: "WEARD Management Limited",
  url: `${SITE_URL}/`,
  logo: absolute("/icon-512.png"),
  image: absolute("/og-image.jpg"),
  email: "info@weardmgmt.com",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "enquiries",
    email: "info@weardmgmt.com",
    url: absolute("/contact"),
  },
  description: "Creator-first talent management agency connecting premium brands with diverse, multicultural and cross-cultural influencer talent.",
  areaServed: ["United Kingdom", "Asia", "APAC"],
  knowsAbout: [
    "Creator talent management",
    "Influencer marketing",
    "Cross-border campaigns",
    "Multicultural creator partnerships",
    "UK market entry for Asian brands",
  ],
  sameAs: ["https://www.instagram.com/weardmgmt", "https://www.tiktok.com/@weardmgmt"],
};

export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "WEARD Management",
  url: `${SITE_URL}/`,
  inLanguage: "en-GB",
  publisher: { "@id": ORGANIZATION_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/roster?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

function StructuredData({ data }) {
  if (!data || (Array.isArray(data) && !data.length)) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }}
    />
  );
}

export function SiteStructuredData() {
  return <StructuredData data={{ "@context": "https://schema.org", "@graph": [organization, website] }} />;
}

const creatorUrl = (creator, locale = "en") => absolute(localizedPath(`/creators/${creator.slug}`, locale));
const creatorSameAs = (creator) => [
  creator.instagram && `https://www.instagram.com/${creator.instagram}/`,
  creator.tiktok && `https://www.tiktok.com/@${creator.tiktok}`,
  creator.youtube,
  creator.facebook,
].filter(Boolean);

function creatorStructuredData(creator, route) {
  const stats = rosterStats.creators[creator.slug] || {};
  const url = creatorUrl(creator, route.locale);
  const counter = (platform, count, label = "followers") => count && {
    "@type": "InteractionCounter",
    interactionType: "https://schema.org/FollowAction",
    userInteractionCount: count,
    description: `${platform} ${label}`,
  };
  const entityType = creator.entityType || "Person";
  const entityName = creator.entityName || creator.name;
  const alternateName = [
    creator.handle,
    ...(entityName !== creator.name ? [creator.name] : []),
  ].filter(Boolean);
  return [
    {
      "@type": "ProfilePage",
      "@id": `${url}#page`,
      url,
      name: `${creator.name} | ${tr(route.locale, "WEARD Creator Roster")}`,
      inLanguage: route.htmlLang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: {
        "@type": entityType,
        "@id": `${url}#${entityType === "Person" ? "person" : "organization"}`,
        name: entityName,
        alternateName,
        description: tr(route.locale, creator.summary),
        image: absolute(creator.image),
        ...(entityType === "Person" ? {
          jobTitle: `${tr(route.locale, creator.category)} ${tr(route.locale, "creator")}`,
          memberOf: { "@id": ORGANIZATION_ID },
        } : {}),
        url,
        sameAs: creatorSameAs(creator),
        agentInteractionStatistic: [
          counter("Instagram", stats.instagram_followers),
          counter("TikTok", stats.tiktok_followers),
          counter("YouTube", stats.youtube_subscribers, "subscribers"),
          counter("Facebook", stats.facebook_followers),
        ].filter(Boolean),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: tr(route.locale, "Home"), item: absolute(localizedPath("/", route.locale)) },
        { "@type": "ListItem", position: 2, name: tr(route.locale, "Roster"), item: absolute(localizedPath("/roster", route.locale)) },
        { "@type": "ListItem", position: 3, name: creator.name, item: url },
      ],
    },
  ];
}

export function RouteStructuredData({ route }) {
  const url = absolute(route.canonicalPath || route.path || "/");
  let graph = [];

  if (route.page === "profile") {
    const creator = creatorShare.find((item) => item.slug === route.creatorSlug);
    if (creator) graph = creatorStructuredData(creator, route);
  } else if (route.page === "roster") {
    graph = [{
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: tr(route.locale, "WEARD Creator Roster"),
      inLanguage: route.htmlLang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: creatorShare.length,
        itemListElement: creatorShare.map((creator, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: creatorUrl(creator, route.locale),
          name: creator.name,
        })),
      },
    }];
  } else if (route.page === "asiancy") {
    const copy = ASIANCY_COPY[route.asiancyLang] || ASIANCY_COPY.en;
    graph = [{
      "@type": "Service",
      "@id": `${url}#service`,
      name: "Asiancy by WEARD",
      serviceType: "UK–Asia influencer marketing and creator campaign management",
      description: copy.metaDescription,
      url,
      provider: { "@id": ORGANIZATION_ID },
      areaServed: ["United Kingdom", "Hong Kong", "China", "Thailand", "APAC"],
    }];
    if (copy.faq) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: copy.faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      });
    }
  } else if (["home", "about", "contact", "privacy", "terms"].includes(route.page)) {
    const types = { home: "WebPage", about: "AboutPage", contact: "ContactPage", privacy: "WebPage", terms: "WebPage" };
    graph = [{
      "@type": types[route.page],
      "@id": `${url}#page`,
      url,
      inLanguage: route.htmlLang,
      name: route.page === "home" ? "WEARD Management" : `${route.page[0].toUpperCase()}${route.page.slice(1)} | WEARD Management`,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
    }];
  }

  return <StructuredData data={graph.length ? { "@context": "https://schema.org", "@graph": graph } : null} />;
}
