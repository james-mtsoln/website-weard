import { createRequire } from "node:module";
import { ASIANCY_LANGS } from "../weard/asiancy-i18n.js";
import { PAGE_PATHS, SITE_LOCALES, SITE_URL, localizedPath } from "../weard/routes.js";

const require = createRequire(import.meta.url);
const creatorShare = require("../weard/creator-share.json");

const absolute = (path) => new URL(path, SITE_URL).href;
const siteLanguages = (basePath) => ({
  "en-GB": absolute(localizedPath(basePath, "en")),
  "zh-Hans": absolute(localizedPath(basePath, "zh-hans")),
  "zh-Hant": absolute(localizedPath(basePath, "zh-hant")),
  "x-default": absolute(localizedPath(basePath, "en")),
});
const asiancyLanguages = {
  ...Object.fromEntries(ASIANCY_LANGS.map((language) => [language.htmlLang, absolute(language.path)])),
  "x-default": absolute("/asiancy"),
};

export default function sitemap() {
  const pages = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: PAGE_PATHS.about, changeFrequency: "monthly", priority: 0.7 },
    { path: PAGE_PATHS.roster, changeFrequency: "weekly", priority: 0.8 },
    { path: PAGE_PATHS.contact, changeFrequency: "monthly", priority: 0.7 },
    { path: PAGE_PATHS.privacy, changeFrequency: "yearly", priority: 0.3 },
    { path: PAGE_PATHS.terms, changeFrequency: "yearly", priority: 0.3 },
  ];
  const entries = pages.flatMap((page) => SITE_LOCALES.map((locale) => ({
    path: localizedPath(page.path, locale),
    basePath: page.path,
    changeFrequency: page.changeFrequency,
    priority: locale === "en" ? page.priority : Math.max(0.3, page.priority - 0.1),
    kind: "site",
  })));
  entries.push(...creatorShare.flatMap((creator) => SITE_LOCALES.map((locale) => ({
    path: localizedPath(`/creators/${creator.slug}`, locale),
    basePath: `/creators/${creator.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
    kind: "site",
  }))));
  entries.push(...ASIANCY_LANGS.map((language) => ({
    path: language.path,
    basePath: "/asiancy",
    changeFrequency: "monthly",
    priority: language.code === "en" ? 0.8 : 0.7,
    kind: "asiancy",
  })));

  return entries.map((entry) => ({
    url: absolute(entry.path),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
    alternates: { languages: entry.kind === "asiancy" ? asiancyLanguages : siteLanguages(entry.basePath) },
  }));
}
