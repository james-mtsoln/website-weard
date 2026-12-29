import { NextIntlClientProvider } from "next-intl";
import App from "../weard/App.jsx";
import { getMessages } from "../i18n/messages.js";

export const metadata = {
  title: "Page Not Found | WEARD Management",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  const route = {
    page: "not-found",
    path: "/404",
    canonicalPath: "/404",
    creatorSlug: null,
    asiancyLang: "en",
    locale: "en",
    htmlLang: "en-GB",
  };
  return (
    <NextIntlClientProvider locale="en" messages={getMessages("en")}>
      <App initialRoute={route} />
    </NextIntlClientProvider>
  );
}
