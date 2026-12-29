import homeAbout from "./home-about.js";
import creators from "./creators.js";
import contactLegal from "./contact-legal.js";
import supplemental from "./supplemental.js";

const catalogs = [homeAbout, creators, contactLegal, supplemental];
const text = {
  "zh-hans": Object.assign({}, ...catalogs.map((catalog) => catalog["zh-hans"])),
  "zh-hant": Object.assign({}, ...catalogs.map((catalog) => catalog["zh-hant"])),
};

export const getTextTranslations = (locale = "en") => text[locale] || {};
export default text;
