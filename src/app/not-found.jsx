import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import App from "../weard/App.jsx";
import { getMessages } from "../i18n/messages.js";
import { getHtmlLang, isLocale } from "../i18n/config.js";

export const dynamic = "force-dynamic";

async function requestLocale() {
  const requestHeaders = await headers();
  const requested = requestHeaders.get("x-weard-locale") || "en";
  return isLocale(requested) ? requested : "en";
}

export async function generateMetadata() {
  const locale = await requestLocale();
  const messages = getMessages(locale, "not-found");
  return {
    title: `${messages.common.notFound.title} | WEARD Management`,
    robots: { index: false, follow: true },
  };
}

export default async function NotFoundPage() {
  const requestHeaders = await headers();
  const locale = await requestLocale();
  const route = {
    page: "not-found",
    path: "/404",
    basePath: "/404",
    canonicalPath: "/404",
    creatorSlug: null,
    asiancyLang: "en",
    locale,
    htmlLang: requestHeaders.get("x-weard-html-lang") || getHtmlLang(locale),
  };
  return (
    <NextIntlClientProvider locale={locale} messages={getMessages(locale, "not-found")}>
      <App initialRoute={route} />
    </NextIntlClientProvider>
  );
}
