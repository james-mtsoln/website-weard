import { createRequire } from "node:module";
import { ASIANCY_COPY, ASIANCY_LANGS } from "../weard/asiancy-i18n.js";
import { CHINESE_LOCALES, SITE_URL, localizedPath } from "../weard/routes.js";
import { getTextTranslations } from "../i18n/translations/index.js";
import { translateWithMap } from "../i18n/translate.js";

const require = createRequire(import.meta.url);
const creatorShare = require("../weard/creator-share.json");

const DEFAULT_IMAGE = "/og-image.jpg";
const DEFAULT_IMAGE_ALT = "WEARD Management brand banner";

const PAGE_META = {
  home: {
    title: "WEARD Management | Creator Talent & Influencer Marketing",
    description: "WEARD Management represents diverse creators and delivers cross-border influencer marketing campaigns for brands across Asia, APAC, Thailand, Hong Kong, and the UK.",
  },
  about: {
    title: "About WEARD Management | Cross-Border Influencer Management",
    description: "Discover WEARD’s creator-first approach to influencer talent management, building bridges between Asian brands and Western audiences across APAC and the UK.",
  },
  roster: {
    title: "WEARD Creator Roster | Curated Influencer Talent Management",
    description: "Explore WEARD’s curated roster of distinctive creators for brand-safe influencer partnerships across food, family, lifestyle, finance, beauty and entertainment in the UK and Asia.",
  },
  contact: {
    title: "Contact WEARD Management | Global Influencer Campaigns",
    description: "Work with WEARD Management on creator campaigns, influencer talent representation and cross-border activations across the UK and Asia.",
  },
  privacy: {
    title: "Privacy Policy | WEARD Management",
    description: "Read how WEARD Management collects, uses and protects personal information.",
  },
  terms: {
    title: "Website Terms | WEARD Management",
    description: "Read the terms governing use of the WEARD Management website.",
  },
  "not-found": {
    title: "Page Not Found | WEARD Management",
    description: "The requested page could not be found. Return to the WEARD Management homepage.",
  },
};

const CHINESE_PAGE_META = {
  "zh-hans": {
    home: { title: "WEARD Management | 创作者经纪与网红营销", description: "WEARD Management 代理多元创作者，为品牌在英国、中国、香港、泰国、亚洲及亚太地区策划跨境网红营销活动。" },
    about: { title: "关于 WEARD Management | 跨境创作者经纪", description: "了解 WEARD 以创作者为核心的经纪理念，连接亚洲品牌与英国、亚太及西方受众。" },
    roster: { title: "WEARD 创作者阵容 | 精选网红经纪", description: "探索 WEARD 精选创作者阵容，涵盖美食、家庭、生活方式、金融、美妆和娱乐，为英国及亚洲品牌提供可靠合作。" },
    contact: { title: "联系 WEARD Management | 全球网红营销合作", description: "联系 WEARD Management，洽谈创作者营销、网红经纪及英国与亚洲跨境推广合作。" },
    privacy: { title: "隐私政策 | WEARD Management", description: "了解 WEARD Management 如何收集、使用及保护个人资料。" },
    terms: { title: "网站使用条款 | WEARD Management", description: "阅读 WEARD Management 网站使用条款。" },
  },
  "zh-hant": {
    home: { title: "WEARD Management | 創作者經紀與網紅行銷", description: "WEARD Management 代理多元創作者，為品牌在英國、中國、香港、泰國、亞洲及亞太地區策劃跨境網紅行銷活動。" },
    about: { title: "關於 WEARD Management | 跨境創作者經紀", description: "了解 WEARD 以創作者為核心的經紀理念，連結亞洲品牌與英國、亞太及西方受眾。" },
    roster: { title: "WEARD 創作者名單 | 精選網紅經紀", description: "探索 WEARD 精選創作者名單，涵蓋美食、家庭、生活風格、金融、美妝及娛樂，為英國及亞洲品牌提供可靠合作。" },
    contact: { title: "聯絡 WEARD Management | 全球網紅行銷合作", description: "聯絡 WEARD Management，洽談創作者行銷、網紅經紀及英國與亞洲跨境推廣合作。" },
    privacy: { title: "私隱政策 | WEARD Management", description: "了解 WEARD Management 如何收集、使用及保護個人資料。" },
    terms: { title: "網站使用條款 | WEARD Management", description: "閱讀 WEARD Management 網站使用條款。" },
  },
};

const absolute = (path) => new URL(path, SITE_URL).href;
const openGraphLocale = (htmlLang = "en-GB") => ({
  "en-GB": "en_GB",
  "zh-Hans": "zh_CN",
  "zh-Hant": "zh_HK",
  th: "th_TH",
  ja: "ja_JP",
  ko: "ko_KR",
}[htmlLang] || htmlLang.replace("-", "_"));

const tr = (locale, value) => locale === "en" ? value : translateWithMap(value, getTextTranslations(locale));
const siteAlternates = (basePath, currentLocale = "en") => ({
  canonical: absolute(localizedPath(basePath, currentLocale)),
  languages: {
    "en-GB": absolute(localizedPath(basePath, "en")),
    "zh-Hans": absolute(localizedPath(basePath, "zh-hans")),
    "zh-Hant": absolute(localizedPath(basePath, "zh-hant")),
    "x-default": absolute(localizedPath(basePath, "en")),
  },
});

const social = ({ title, description, url, htmlLang, image = DEFAULT_IMAGE, alt = DEFAULT_IMAGE_ALT, type = "website" }) => ({
  openGraph: {
    type,
    url,
    title,
    description,
    siteName: "WEARD Management",
    locale: openGraphLocale(htmlLang),
    images: [{ url: absolute(image), alt, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: absolute(image), alt, width: 1200, height: 630 }],
    site: "@weardmgmt",
  },
});

export function buildPageMetadata(route) {
  const locale = CHINESE_LOCALES.includes(route.locale) ? route.locale : "en";
  if (route.page === "asiancy") {
    const language = ASIANCY_LANGS.find((item) => item.code === route.asiancyLang) || ASIANCY_LANGS[0];
    const copy = ASIANCY_COPY[language.code] || ASIANCY_COPY.en;
    const title = copy.metaTitle;
    const description = copy.metaDescription;
    const url = absolute(language.path);
    return {
      title,
      description,
      alternates: {
        canonical: url,
        languages: {
          ...Object.fromEntries(ASIANCY_LANGS.map((item) => [item.htmlLang, absolute(item.path)])),
          "x-default": absolute("/asiancy"),
        },
      },
      ...social({ title, description, url, htmlLang: language.htmlLang }),
    };
  }

  if (route.page === "profile") {
    const creator = creatorShare.find((item) => item.slug === route.creatorSlug);
    if (creator) {
      const summary = tr(locale, creator.summary);
      const title = locale === "en"
        ? `${creator.name} | WEARD Creator Roster`
        : `${creator.name} | ${locale === "zh-hans" ? "WEARD 创作者阵容" : "WEARD 創作者名單"}`;
      const description = locale === "en"
        ? `${creator.name} (${creator.handle}): ${summary} Represented by WEARD Management.`
        : `${creator.name}（${creator.handle}）：${summary}${locale === "zh-hans" ? "由 WEARD Management 代理。" : "由 WEARD Management 代表管理。"}`;
      const basePath = `/creators/${creator.slug}`;
      const url = absolute(localizedPath(basePath, locale));
      const alt = `${creator.name}, ${tr(locale, creator.category)}, WEARD Management`;
      return {
        title,
        description,
        alternates: siteAlternates(basePath, locale),
        ...social({ title, description, url, htmlLang: route.htmlLang, image: `/og/${creator.slug}.jpg`, alt, type: "profile" }),
      };
    }
  }

  const meta = CHINESE_PAGE_META[locale]?.[route.page] || PAGE_META[route.page] || PAGE_META["not-found"];
  const basePath = route.basePath || route.path || "/";
  const url = absolute(route.canonicalPath || localizedPath(basePath, locale));
  const alternateBasePath = route.page === "home" && route.path === "/card" ? "/" : basePath;
  return {
    title: meta.title,
    description: meta.description,
    alternates: route.page === "not-found" ? { canonical: url } : siteAlternates(alternateBasePath, locale),
    robots: route.page === "not-found" ? { index: false, follow: true } : {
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
    ...social({ title: meta.title, description: meta.description, url, htmlLang: route.htmlLang }),
  };
}
