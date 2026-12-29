import { NextIntlClientProvider } from "next-intl";
import { createRequire } from "node:module";
import { notFound, redirect } from "next/navigation";
import App from "../../weard/App.jsx";
import { resolveWeardRoute } from "../../weard/routes.js";
import { getMessages } from "../../i18n/messages.js";
import { buildPageMetadata } from "../../seo/metadata.js";
import { RouteStructuredData } from "../../seo/jsonld.jsx";

const require = createRequire(import.meta.url);
const creatorShare = require("../../weard/creator-share.json");

export const dynamic = "force-dynamic";

const creatorSlugs = creatorShare.map((creator) => creator.slug);

async function routeFromParams(params) {
  const { slug = [] } = await params;
  return resolveWeardRoute(`/${slug.join("/")}`, creatorSlugs);
}

export async function generateMetadata({ params }) {
  const route = await routeFromParams(params);
  return buildPageMetadata(route);
}

export default async function Page({ params, searchParams }) {
  const route = await routeFromParams(params);
  if (route.page === "redirect") redirect(route.redirectTo);
  if (route.page === "not-found") notFound();
  const query = await searchParams;
  const searchQuery = typeof query?.search === "string" ? query.search.slice(0, 120) : "";
  const contactMode = query?.mode === "talent" ? "talent" : "default";

  return (
    <NextIntlClientProvider locale={route.locale} messages={getMessages(route.locale, route.page)}>
      <RouteStructuredData route={route} />
      <App initialRoute={{ ...route, searchQuery, contactMode }} />
    </NextIntlClientProvider>
  );
}
