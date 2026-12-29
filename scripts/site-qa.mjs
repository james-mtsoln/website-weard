import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = 5182;
const base = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  { env: { ...process.env, NODE_ENV: "production" }, stdio: "ignore" },
);

async function waitForServer() {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    if (server.exitCode !== null) throw new Error("Site QA server exited before becoming ready");
    try { if ((await fetch(base)).ok) return; } catch { /* starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Site QA server did not become ready");
}

async function get(path) {
  const response = await fetch(`${base}${path}`);
  return { response, body: await response.text() };
}

try {
  await waitForServer();
  const sitemap = await get("/sitemap.xml");
  assert.equal(sitemap.response.status, 200);
  const paths = [...sitemap.body.matchAll(/<loc>https:\/\/weardmgmt\.com([^<]*)<\/loc>/g)]
    .map((match) => match[1] || "/");
  assert(paths.length >= 60, "Expected the complete English, Chinese and Asiancy sitemap");

  const failures = [];
  let totalHtmlBytes = 0;
  for (const path of paths) {
    const { response, body } = await get(path);
    const issues = [];
    if (response.status !== 200) issues.push(`HTTP ${response.status}`);
    if (!/<title>[^<]+<\/title>/.test(body)) issues.push("missing title");
    if (!/<meta name="description" content="[^"]+/.test(body)) issues.push("missing description");
    if (!/<link rel="canonical" href="https:\/\/weardmgmt\.com/.test(body)) issues.push("missing canonical");
    const h1Count = (body.match(/<h1[\s>]/g) || []).length;
    if (h1Count !== 1) issues.push(`H1 count ${h1Count}`);
    if (/href="#"/.test(body)) issues.push("placeholder link");
    for (const [index, match] of [...body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].entries()) {
      try { JSON.parse(match[1]); } catch (error) { issues.push(`invalid JSON-LD ${index + 1}: ${error.message}`); }
    }
    if (path.startsWith("/zh-hans") && !/<html[^>]+lang="zh-Hans"/.test(body)) issues.push("wrong Simplified Chinese HTML lang");
    if (path.startsWith("/zh-hant") && !/<html[^>]+lang="zh-Hant"/.test(body)) issues.push("wrong Traditional Chinese HTML lang");
    if (path.includes("/creators/") && !/"ProfilePage"/.test(body)) issues.push("missing ProfilePage schema");
    if (issues.length) failures.push({ path, issues });
    totalHtmlBytes += Buffer.byteLength(body);
  }
  assert.deepEqual(failures, []);
  console.log(`PASS ${paths.length} indexed routes: status, metadata, H1, canonical, language and JSON-LD`);

  const home = await get("/");
  assert.match(home.body, /alt="Amazon logo"/);
  assert.match(home.body, /property="og:image:width" content="1200"/);
  assert.match(home.body, /property="og:image:height" content="630"/);
  assert.match(home.body, /name="googlebot"/i);
  assert.match(home.body, /max-image-preview:large/i);
  assert.match(home.body, /max-snippet:-1/i);
  assert.match(home.body, /max-video-preview:-1/i);
  console.log("PASS social image dimensions, brand alt text and enhanced crawl directives");

  const roster = await get("/roster");
  const optimizedImage = roster.body.match(/<img[^>]+src="(\/_next\/image\?[^"]+)"/);
  assert(optimizedImage, "Expected responsive optimized creator images");
  const imageResponse = await fetch(`${base}${optimizedImage[1].replaceAll("&amp;", "&")}`, {
    headers: { Accept: "image/avif,image/webp,image/*" },
  });
  assert.equal(imageResponse.status, 200);
  assert.match(imageResponse.headers.get("content-type") || "", /image\/(avif|webp)/);
  assert.match(imageResponse.headers.get("cache-control") || "", /max-age=/);
  console.log("PASS responsive creator image optimization and modern format negotiation");

  const mediaResponse = await fetch(`${base}/media/logos/amazon.png`);
  assert.equal(mediaResponse.status, 200);
  assert.match(mediaResponse.headers.get("cache-control") || "", /max-age=86400/);
  assert.match(mediaResponse.headers.get("cache-control") || "", /stale-while-revalidate=604800/);
  console.log("PASS public media caching policy");

  for (const path of ["/llms.txt", "/llms-full.txt", "/robots.txt"]) {
    const { response, body } = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(body, /WEARD/i);
  }
  const llms = await get("/llms.txt");
  assert.match(llms.body, /https:\/\/weardmgmt\.com\/zh-hans/);
  assert.match(llms.body, /https:\/\/weardmgmt\.com\/zh-hant/);
  console.log("PASS robots and bilingual LLM discovery files");

  console.log(`Site QA completed successfully. Indexed SSR HTML: ${Math.round(totalHtmlBytes / 1024)} KiB.`);
} finally {
  server.kill();
}
