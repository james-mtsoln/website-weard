# WEARD Site — Next.js SSR

WEARD Management's website, migrated from Vite/React to **Next.js 16 App Router with server-side rendering**. The existing visual system, creator media, animations, responsive layouts, shortlist, forms and interactions are retained.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production

```bash
npm run build
npm start
```

This is an SSR application, not a static `dist/` export. Deploy it to Vercel or a Node.js host that supports Next.js. Namecheap/cPanel static hosting and GitHub Pages are not suitable unless an external Next.js server is used.

GitHub Actions runs regression tests and a production build; it no longer deploys GitHub Pages. Connect the repository to Vercel or your Node.js deployment pipeline for releases.

## Architecture

- `src/app/[[...slug]]/page.jsx` — server route resolution, SSR entry point and per-request metadata.
- `src/weard/App.jsx` — existing interactive UI, kept intact to minimise visual and behavioural drift.
- `src/weard/routes.js` — shared public route map and canonical route resolution.
- `src/i18n/` — locale configuration and message loading through `next-intl`.
- `src/i18n/T.jsx` — SSR-safe translated text renderer; adds no wrapper DOM.
- `src/i18n/translations/` — Simplified and Traditional Chinese content catalogs.
- `src/seo/` — page metadata and JSON-LD structured data.
- `src/app/api/contact/route.js` — Next.js contact API; validation and EmailJS delivery remain server-only.
- `src/server/contact.js` — shared contact handler used by the API and regression tests.

All public pages are server rendered. Browser hydration adds animation, video, menu, filtering, shortlist, consent and form behaviour. Unknown pages return HTTP 404, and retired/typo URLs use permanent redirects.

## Internationalisation

Full-site Chinese versions are available alongside the unprefixed English site:

- `/` — English (default)
- `/zh-hans` and `/zh-hans/<page>` — Simplified Chinese
- `/zh-hant` and `/zh-hant/<page>` — Traditional Chinese

Chinese localisation covers navigation, home, about, roster filters, creator profiles and biographies, shortlists, contact forms, validation messages, cookie/privacy content and website terms. Creator names, brand names, social handles and statistics remain consistent across locales.

Existing Asiancy URLs are preserved:

- `/asiancy` — English (default)
- `/zh-hans/asiancy` — Simplified Chinese
- `/zh-hant/asiancy` — Traditional Chinese
- `/th/asiancy` — Thai
- `/ja/asiancy` — Japanese
- `/ko/asiancy` — Korean

The HTML `lang`, translated content, canonical URL, Open Graph locale and `hreflang` cluster are rendered on the server. Internal links remain within the selected Chinese locale; Thai, Japanese and Korean remain specific to Asiancy.

To extend translations:

1. Add shared navigation/footer messages in `src/i18n/messages.js`.
2. Add page, creator, contact or legal copy to the matching catalog in `src/i18n/translations/`; English source text is the lookup key.
3. Update Asiancy copy in `src/weard/asiancy-i18n.js` when that service page changes.
4. New Asiancy-only locales use `ASIANCY_LANGS`. New full-site locales also require `SITE_LOCALES` and route/metadata configuration.

## SEO and generative-engine discovery

- Full page content is present in SSR HTML; no crawler-only fallback DOM is used.
- Route-specific titles, descriptions, canonicals, robots, Open Graph and Twitter cards.
- Creator `ProfilePage`, `Person` and breadcrumb schema; roster `CollectionPage`/`ItemList`; organisation, website, service and Asiancy FAQ schema.
- Dynamic `/sitemap.xml` and `/robots.txt`.
- `/llms.txt` and `/llms-full.txt` provide concise, source-controlled entity and service references for AI crawlers.
- Old SEO URLs permanently redirect to the relevant live page.

These measures improve machine readability and eligibility for discovery; they do not guarantee rankings or citations.

## Environment

Copy `.env.example` to `.env.local` and configure only the delivery mode you use.

### Next.js contact API with EmailJS

```dotenv
EMAILJS_SERVICE_ID=
EMAILJS_BRAND_TEMPLATE_ID=
EMAILJS_TALENT_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
EMAILJS_PRIVATE_KEY=
```

These values are server-only. Never expose them with `NEXT_PUBLIC_`.

### Public Formspree endpoint

```dotenv
NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/YOUR_FORM_ID
```

This endpoint is public by design. Screenshot attachments require a Formspree plan that supports file uploads. Verify actual inbox delivery after activation.

### Email handoff

```dotenv
NEXT_PUBLIC_CONTACT_MODE=mailto
```

The visitor's email app opens a draft; the site does not claim the message was sent. Screenshots must be attached manually.

## Verification

```bash
npm test
npm run build
npm run test:ssr
npm run test:site
npm run test:browser
```

`npm test` covers contact validation, English/Chinese route resolution, canonical URLs, hreflang and translated social metadata. `npm run test:ssr` starts the production build and verifies raw SSR HTML, Chinese creator/form/legal content, status codes, redirects, structured data and crawler files. `npm run test:site` crawls every indexed URL and checks JSON-LD, social previews, responsive images, caching and LLM discovery files. The browser suite checks mobile keyboard navigation, required fields, mocked success/failure states, creator navigation, English/Chinese accessibility and horizontal overflow at 390px and 1280px. It mocks Formspree and never sends email.

Install Chromium or set `CHROMIUM_PATH` to an existing Chromium/Chrome executable before running the browser suite.

## Media maintenance

Existing scripts remain available for share cards, video posters and roster statistics. Video previews retain the original performance behaviour: no automatic video requests on touch roster cards, reduced-motion/save-data respect, and hover/focus loading on supported devices.
