import test from "node:test";
import assert from "node:assert/strict";
import { buildPageMetadata } from "../src/seo/metadata.js";
import { resolveWeardRoute } from "../src/weard/routes.js";

test("home and creator metadata include absolute canonical and social cards", () => {
  const home = buildPageMetadata(resolveWeardRoute("/", []));
  assert.equal(home.alternates.canonical, "https://weardmgmt.com/");
  assert.equal(home.openGraph.images[0].url, "https://weardmgmt.com/og-image.jpg");

  const creator = buildPageMetadata(resolveWeardRoute("/creators/alissa-eady", ["alissa-eady"]));
  assert.equal(creator.alternates.canonical, "https://weardmgmt.com/creators/alissa-eady");
  assert.equal(creator.openGraph.type, "profile");
  assert.equal(creator.openGraph.images[0].url, "https://weardmgmt.com/og/alissa-eady.jpg");
});

test("Asiancy exposes a complete hreflang cluster and translated metadata", () => {
  const route = resolveWeardRoute("/th/asiancy", []);
  const metadata = buildPageMetadata(route);
  assert.equal(metadata.alternates.canonical, "https://weardmgmt.com/th/asiancy");
  assert.equal(metadata.alternates.languages["x-default"], "https://weardmgmt.com/asiancy");
  assert.equal(metadata.alternates.languages["zh-Hans"], "https://weardmgmt.com/zh-hans/asiancy");
  assert.equal(metadata.openGraph.locale, "th_TH");
  assert.match(metadata.title, /Asiancy/);
});

test("not-found metadata is excluded from search indices", () => {
  const metadata = buildPageMetadata(resolveWeardRoute("/missing", []));
  assert.deepEqual(metadata.robots, { index: false, follow: true });
});

test("Chinese pages and profiles have translated metadata and a three-language cluster", () => {
  const about = buildPageMetadata(resolveWeardRoute("/zh-hant/about", []));
  assert.match(about.title, /關於/);
  assert.equal(about.alternates.canonical, "https://weardmgmt.com/zh-hant/about");
  assert.equal(about.alternates.languages["en-GB"], "https://weardmgmt.com/about");
  assert.equal(about.alternates.languages["zh-Hans"], "https://weardmgmt.com/zh-hans/about");
  assert.equal(about.openGraph.locale, "zh_HK");

  const creator = buildPageMetadata(resolveWeardRoute("/zh-hans/creators/alissa-eady", ["alissa-eady"]));
  assert.match(creator.title, /创作者阵容/);
  assert.match(creator.description, /英国生活方式/);
  assert.equal(creator.alternates.canonical, "https://weardmgmt.com/zh-hans/creators/alissa-eady");
  assert.equal(creator.alternates.languages["x-default"], "https://weardmgmt.com/creators/alissa-eady");
});
