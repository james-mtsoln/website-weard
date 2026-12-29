import { ASIANCY_LANGS, asiancyLangFromPath } from "./asiancy-i18n.js";

export const SITE_URL = "https://weardmgmt.com";
export const CHINESE_LOCALES = ["zh-hans", "zh-hant"];
export const SITE_LOCALES = ["en", ...CHINESE_LOCALES];

export const PAGE_PATHS = {
  home: "/",
  about: "/about",
  roster: "/roster",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  asiancy: "/asiancy",
};

export const CARD_PATHS = new Set(["/card"]);

export const RETIRED_SEO_PATHS = new Set([
  "/influencer-marketing-agency",
  "/apac-influencer-marketing",
  "/asia-to-uk-influencer-marketing",
  "/diverse-creators",
  "/asian-influencers-uk",
  "/cultural-campaign-creators",
  "/brands",
]);

export const normalizePath = (path = "/") => {
  const pathname = String(path).split(/[?#]/, 1)[0] || "/";
  return pathname.replace(/\/+$/, "") || "/";
};

export const isChineseLocale = (locale) => CHINESE_LOCALES.includes(locale);
export const siteLocale = (locale) => isChineseLocale(locale) ? locale : "en";

export function localizedPath(basePath, locale = "en") {
  const path = normalizePath(basePath);
  if (!locale || locale === "en") return path;
  return `/${locale}${path === "/" ? "" : path}` || `/${locale}`;
}

export function localeFromPath(path) {
  const normalized = normalizePath(path);
  const first = normalized.split("/").filter(Boolean)[0];
  if (CHINESE_LOCALES.includes(first)) return first;
  return asiancyLangFromPath(normalized) || "en";
}

function routeParts(path) {
  const normalized = normalizePath(path);
  const segments = normalized.split("/").filter(Boolean);
  const first = segments[0];
  if (CHINESE_LOCALES.includes(first)) {
    const basePath = `/${segments.slice(1).join("/")}`.replace(/\/+$/, "") || "/";
    return { locale: first, basePath, normalized };
  }
  const asiancyBasePath = `/${segments.slice(1).join("/")}`.replace(/\/+$/, "") || "/";
  if (ASIANCY_LANGS.some((language) => language.code === first) && asiancyBasePath === "/asiancy") {
    return { locale: first, basePath: asiancyBasePath, normalized };
  }
  return { locale: "en", basePath: normalized, normalized };
}

export function resolveWeardRoute(path, creatorSlugs = []) {
  const { locale, basePath, normalized } = routeParts(path);
  const htmlLang = ASIANCY_LANGS.find((language) => language.code === locale)?.htmlLang || "en-GB";
  const creatorMatch = basePath.match(/^\/creators\/([^/]+)$/);
  if (creatorMatch && creatorSlugs.includes(creatorMatch[1])) {
    return {
      page: "profile",
      path: normalized,
      basePath,
      canonicalPath: localizedPath(basePath, locale),
      creatorSlug: creatorMatch[1],
      asiancyLang: "en",
      locale,
      htmlLang,
    };
  }

  if (locale === "en" && CARD_PATHS.has(basePath)) {
    return { page: "home", path: normalized, basePath, canonicalPath: "/", creatorSlug: null, asiancyLang: "en", locale: "en", htmlLang: "en-GB" };
  }

  if (locale === "en" && RETIRED_SEO_PATHS.has(basePath)) {
    return { page: "redirect", path: normalized, basePath, redirectTo: "/asiancy" };
  }

  // Thai, Japanese and Korean remain Asiancy-only locales. Chinese locales
  // support every public page as well as the existing Asiancy translations.
  const asiancyLang = asiancyLangFromPath(normalized);
  if (asiancyLang && basePath === "/asiancy") {
    const language = ASIANCY_LANGS.find((item) => item.code === asiancyLang) || ASIANCY_LANGS[0];
    return {
      page: "asiancy",
      path: normalized,
      basePath: "/asiancy",
      canonicalPath: language.path,
      creatorSlug: null,
      asiancyLang,
      locale: language.code,
      htmlLang: language.htmlLang,
    };
  }

  const page = Object.entries(PAGE_PATHS).find(([, pagePath]) => pagePath === basePath)?.[0];
  if (page && (locale === "en" || isChineseLocale(locale))) {
    return {
      page,
      path: normalized,
      basePath,
      canonicalPath: localizedPath(basePath, locale),
      creatorSlug: null,
      asiancyLang: page === "asiancy" ? locale : "en",
      locale,
      htmlLang,
    };
  }

  return {
    page: "not-found",
    path: normalized,
    basePath,
    canonicalPath: normalized,
    creatorSlug: null,
    asiancyLang: "en",
    locale,
    htmlLang,
  };
}
