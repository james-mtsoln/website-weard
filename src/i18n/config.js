import { ASIANCY_LANGS } from "../weard/asiancy-i18n.js";

export const defaultLocale = "en";
export const locales = ASIANCY_LANGS.map((language) => language.code);
export const localeSettings = Object.fromEntries(
  ASIANCY_LANGS.map((language) => [language.code, language]),
);

export const isLocale = (locale) => locales.includes(locale);
export const getHtmlLang = (locale) => localeSettings[locale]?.htmlLang || "en-GB";
