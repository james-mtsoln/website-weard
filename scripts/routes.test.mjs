import test from "node:test";
import assert from "node:assert/strict";
import { localeFromPath, localizedPath, normalizePath, resolveWeardRoute } from "../src/weard/routes.js";

const creators = ["alissa-eady", "jno-pwnr"];

test("public paths resolve to their server-rendered pages", () => {
  for (const [path, page] of [
    ["/", "home"],
    ["/about", "about"],
    ["/roster", "roster"],
    ["/contact", "contact"],
    ["/privacy", "privacy"],
    ["/terms", "terms"],
    ["/asiancy", "asiancy"],
    ["/creators/alissa-eady", "profile"],
  ]) {
    assert.equal(resolveWeardRoute(path, creators).page, page, path);
  }
});

test("creator, card, language and trailing-slash routes keep canonical URLs", () => {
  assert.equal(resolveWeardRoute("/creators/jno-pwnr", creators).creatorSlug, "jno-pwnr");
  assert.equal(resolveWeardRoute("/about/", creators).canonicalPath, "/about");
  assert.equal(resolveWeardRoute("/card", creators).canonicalPath, "/");
  assert.equal(resolveWeardRoute("/zh-hant/asiancy", creators).asiancyLang, "zh-hant");
  assert.equal(resolveWeardRoute("/zh-hant/asiancy", creators).htmlLang, "zh-Hant");
  assert.equal(resolveWeardRoute("/zh-hans", creators).page, "home");
  assert.equal(resolveWeardRoute("/zh-hans/about", creators).canonicalPath, "/zh-hans/about");
  assert.equal(resolveWeardRoute("/zh-hant/creators/jno-pwnr", creators).creatorSlug, "jno-pwnr");
  assert.equal(resolveWeardRoute("/zh-hant/creators/jno-pwnr", creators).htmlLang, "zh-Hant");
  assert.equal(localizedPath("/creators/jno-pwnr", "zh-hans"), "/zh-hans/creators/jno-pwnr");
  assert.equal(localeFromPath("/zh-hant/contact"), "zh-hant");
  assert.equal(normalizePath("/roster/?search=food"), "/roster");
});

test("unknown pages and profiles return a real not-found route", () => {
  assert.equal(resolveWeardRoute("/not-a-page", creators).page, "not-found");
  assert.equal(resolveWeardRoute("/creators/not-a-creator", creators).page, "not-found");
  assert.equal(resolveWeardRoute("/th/about", creators).page, "not-found");
});

test("retired SEO paths map to permanent redirect targets", () => {
  assert.deepEqual(resolveWeardRoute("/brands", creators), {
    page: "redirect",
    path: "/brands",
    basePath: "/brands",
    redirectTo: "/asiancy",
  });
});
