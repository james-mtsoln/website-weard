import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = 5181;
const base = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  { env: { ...process.env, NODE_ENV: "production" }, stdio: "inherit" },
);

async function waitForServer() {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    if (server.exitCode !== null) throw new Error("SSR test server exited before becoming ready");
    try {
      const response = await fetch(base);
      if (response.ok) return;
      if (response.status >= 500) throw new Error(`SSR test server returned HTTP ${response.status}`);
    } catch { /* server is starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("SSR test server did not become ready");
}

async function html(path) {
  const response = await fetch(`${base}${path}`);
  return { response, body: await response.text() };
}

try {
  await waitForServer();

  const home = await html("/");
  assert.equal(home.response.status, 200);
  assert.match(home.body, /<html[^>]+lang="en-GB"/);
  assert.match(home.body, /WEARD/);
  assert.match(home.body, /Talent Management Agency/i);
  // Next's metadata serializer normalises the root URL by dropping the trailing slash.
  assert.match(home.body, /<link rel="canonical" href="https:\/\/weardmgmt\.com\/?"/);
  assert.match(home.body, /"@type":"Organization"/);
  assert.doesNotMatch(home.body, /"ProfessionalService"/);
  assert.match(home.body, /alt="Amazon logo"/);
  assert.match(home.body, /Powered by/);
  assert.match(home.body, /href="https:\/\/www\.mtsoln\.com"/);
  console.log("PASS home SSR content, language, canonical and organisation schema");

  const creator = await html("/creators/alissa-eady");
  assert.equal(creator.response.status, 200);
  assert.match(creator.body, /Alissa Eady/);
  assert.match(creator.body, /"ProfilePage"/);
  assert.match(creator.body, /https:\/\/weardmgmt\.com\/og\/alissa-eady\.jpg/);
  console.log("PASS creator SSR content, ProfilePage schema and social image");

  const about = await html("/about");
  for (const copy of [
    "Our roster is built on individuality, not volume.",
    "Culture shapes what people find funny, interesting, relevant and worth sharing.",
    "From positioning and partnerships to pricing, audience development and new markets",
    "Creators, audiences and brands are increasingly global.",
  ]) assert.ok(about.body.includes(copy), `Missing SSR About copy: ${copy}`);
  console.log("PASS all About pillar content is present in initial HTML");

  const family = await html("/creators/the-olive-tree-family");
  assert.match(family.body, /"mainEntity":{"@type":"Organization"/);
  assert.match(family.body, /https:\/\/www\.youtube\.com\/@theolivetreefamily/);
  const rob = await html("/creators/very-british-problems");
  assert.match(rob.body, /"mainEntity":{"@type":"Person"/);
  assert.match(rob.body, /"name":"Rob"/);
  assert.match(rob.body, /https:\/\/www\.youtube\.com\/@verybritishproblems/);
  assert.match(rob.body, /https:\/\/www\.facebook\.com\/soverybritish/);
  console.log("PASS creator entity types and complete verified social identities");

  const search = await html("/roster?search=Alissa");
  assert.equal(search.response.status, 200);
  assert.match(search.body, /value="Alissa"/);
  assert.match(search.body, /View Alissa Eady&#x27;s WEARD profile/);
  assert.doesNotMatch(search.body, /View Immi Faith&#x27;s WEARD profile/);
  console.log("PASS server-rendered roster search query");

  const thai = await html("/th/asiancy");
  assert.equal(thai.response.status, 200);
  assert.match(thai.body, /<html[^>]+lang="th"/);
  assert.match(thai.body, /เอเชีย/);
  assert.match(thai.body, /hreflang="x-default"/i);
  assert.match(thai.body, /https:\/\/weardmgmt\.com\/zh-hans\/asiancy/);
  console.log("PASS translated SSR content, HTML lang and hreflang cluster");

  const simplified = await html("/zh-hans/");
  assert.equal(simplified.response.status, 200);
  assert.match(simplified.body, /<html[^>]+lang="zh-Hans"/);
  assert.match(simplified.body, /首页/);
  assert.match(simplified.body, /网红营销/);
  assert.match(simplified.body, /13 位创作者/);
  assert.doesNotMatch(simplified.body, />\$13/);
  assert.match(simplified.body, /<link rel="canonical" href="https:\/\/weardmgmt\.com\/zh-hans"/);
  assert.match(simplified.body, /hrefLang="zh-Hant"/);
  console.log("PASS Simplified Chinese home SSR and metadata");

  const traditional = await html("/zh-hant/about");
  assert.equal(traditional.response.status, 200);
  assert.match(traditional.body, /<html[^>]+lang="zh-Hant"/);
  assert.match(traditional.body, /關於我們/);
  assert.match(traditional.body, /文化/);
  assert.match(traditional.body, /創作者、受眾與品牌，正日益走向全球。/);
  assert.match(traditional.body, /<link rel="canonical" href="https:\/\/weardmgmt\.com\/zh-hant\/about"/);
  console.log("PASS Traditional Chinese about SSR and metadata");

  const chineseCreator = await html("/zh-hans/creators/alissa-eady");
  assert.equal(chineseCreator.response.status, 200);
  assert.match(chineseCreator.body, /英国生活方式与烹饪创作者/);
  assert.match(chineseCreator.body, /TikTok 粉丝/);
  assert.match(chineseCreator.body, /href="\/zh-hans\/creators\/alissa-eady"/);
  console.log("PASS Chinese creator biography, labels and localized links");

  const [chineseContact, chinesePrivacy] = await Promise.all([
    html("/zh-hant/contact"),
    html("/zh-hans/privacy"),
  ]);
  assert.match(chineseContact.body, /公司 \/ 品牌/);
  assert.match(chineseContact.body, /發送需求簡報/);
  assert.match(chinesePrivacy.body, /隐私政策/);
  assert.match(chinesePrivacy.body, /我们收集的信息/);
  console.log("PASS Chinese forms and legal content SSR");

  const missing = await html("/not-a-real-page");
  assert.equal(missing.response.status, 404);
  assert.match(missing.body, /Page not found/);
  assert.match(missing.body, /noindex/);
  console.log("PASS real 404 status with noindex content");

  const chineseMissing = await html("/zh-hans/not-a-real-page");
  assert.equal(chineseMissing.response.status, 404);
  // Next's initial streamed error shell has no lang attribute; verify the
  // localized metadata and the complete streamed root-layout locale instead.
  assert.match(chineseMissing.body, /找不到页面/);
  assert.match(chineseMissing.body, /\\"lang\\":\\"zh-Hans\\"/);
  assert.match(chineseMissing.body, /noindex/);
  console.log("PASS localized Chinese 404 status, language and noindex");

  const card = await html("/card");
  assert.equal(card.response.status, 200);
  assert.match(card.body, /aria-label="简体中文"[^>]+/);
  assert.doesNotMatch(card.body, /href="\/zh-hans\/card"/);
  console.log("PASS business-card alias language links use supported routes");

  const retired = await fetch(`${base}/brands`, { redirect: "manual" });
  assert.equal(retired.status, 308);
  assert.equal(retired.headers.get("location"), "/asiancy");
  console.log("PASS permanent retired-route redirect");

  const [robots, sitemap, llms] = await Promise.all([
    html("/robots.txt"),
    html("/sitemap.xml"),
    html("/llms.txt"),
  ]);
  assert.match(robots.body, /Sitemap: https:\/\/weardmgmt\.com\/sitemap.xml/i);
  assert.match(sitemap.body, /https:\/\/weardmgmt\.com\/creators\/alissa-eady/);
  assert.match(sitemap.body, /https:\/\/weardmgmt\.com\/ko\/asiancy/);
  assert.match(sitemap.body, /https:\/\/weardmgmt\.com\/zh-hans\/about/);
  assert.match(sitemap.body, /https:\/\/weardmgmt\.com\/zh-hant\/creators\/alissa-eady/);
  assert.match(llms.body, /WEARD Management/);
  assert.match(llms.body, /https:\/\/weardmgmt\.com\/llms-full\.txt/);
  console.log("PASS robots, complete sitemap and AI-readable summary");

  console.log("SSR smoke checks completed successfully.");
} finally {
  server.kill();
}
