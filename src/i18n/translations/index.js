import homeAbout from "./home-about.js";
import creators from "./creators.js";
import contactLegal from "./contact-legal.js";
import supplemental from "./supplemental.js";

const allCatalogs = [homeAbout, creators, contactLegal, supplemental];
const sharedCatalogs = [homeAbout, supplemental];
const pageCatalogs = {
  home: sharedCatalogs,
  about: sharedCatalogs,
  roster: sharedCatalogs,
  asiancy: sharedCatalogs,
  profile: [homeAbout, creators, supplemental],
  contact: [homeAbout, contactLegal, supplemental],
  privacy: [homeAbout, contactLegal, supplemental],
  terms: [homeAbout, contactLegal, supplemental],
  "not-found": sharedCatalogs,
};

const merge = (catalogs, locale) => Object.assign(
  {},
  ...catalogs.map((catalog) => catalog[locale] || {}),
);

const text = {
  "zh-hans": merge(allCatalogs, "zh-hans"),
  "zh-hant": merge(allCatalogs, "zh-hant"),
};

const pageText = Object.fromEntries(
  ["zh-hans", "zh-hant"].map((locale) => [
    locale,
    Object.fromEntries(
      Object.entries(pageCatalogs).map(([page, catalogs]) => [page, merge(catalogs, locale)]),
    ),
  ]),
);

// Server metadata can request the complete catalog. Client messages are scoped
// to the current page so Chinese routes do not serialize unrelated translations.
export const getTextTranslations = (locale = "en", page) => (
  page ? pageText[locale]?.[page] || {} : text[locale] || {}
);
export default text;
