import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale } from "./config.js";
import { getMessages } from "./messages.js";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : defaultLocale;
  return { locale, messages: getMessages(locale) };
});
