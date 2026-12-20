// Chặn ngôn ngữ trình duyệt (20/12/2026): Việt, Trung, Lào, Khmer, Miến Điện ở web chính
// (Cloudflare Worker, .htaccess, vercel.json) và hai landing (vercel.json, .htaccess, JS).
import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { handleCountryRequest, isBlockedLanguage } from "../cloudflare/country-worker.js";

const blocked = ["vi", "vi-VN", "vi-VN,vi;q=0.9,en;q=0.8", "zh-CN", "zh-TW,zh;q=0.9", "zh", "lo-LA", "lo", "km-KH", "km", "my-MM", "my", " VI-vn", "zh_CN"];
const allowed = ["en-US,en;q=0.9", "en-US,vi;q=0.8", "ko-KR", "ms-MY", "th-TH", "ja", "fr-FR", "", "mya", "kmr", "lol", "zha"];
const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");

test("main-site worker blocks the five browser languages and lets others through", async () => {
  for (const value of blocked) assert.equal(isBlockedLanguage(value), true, value);
  for (const value of allowed) assert.equal(isBlockedLanguage(value), false, value);
  const req = (lang) => { const r = new Request("https://hoangluxury.travel/", { headers: { "Accept-Language": lang } }); Object.defineProperty(r, "cf", { value: { country: "US" } }); return r; };
  assert.equal((await handleCountryRequest(req("zh-CN"), () => assert.fail("origin"))).status, 403);
  assert.equal(await (await handleCountryRequest(req("en-US"), () => new Response("origin"))).text(), "origin");
});

test("main-site .htaccess and vercel.json use the same language list; Vercel blocks only KP by country", async () => {
  const htaccess = await read("public/.htaccess");
  const cond = htaccess.match(/^RewriteCond %\{HTTP:Accept-Language\} (\S+) \[NC\]$/m);
  assert.ok(cond, "language rule present");
  const apache = new RegExp(cond[1], "i");
  for (const value of blocked) assert.equal(apache.test(value), true, value);
  for (const value of allowed) assert.equal(apache.test(value), false, value);
  const vercel = JSON.parse(await read("vercel.json"));
  const lang = vercel.redirects.find((r) => r.has?.[0]?.key === "accept-language");
  const geo = vercel.redirects.find((r) => r.has?.[0]?.key === "x-vercel-ip-country");
  assert.equal(vercel.redirects.indexOf(lang), 0, "language rule runs first");
  const v = new RegExp(lang.has[0].value);
  for (const value of blocked) assert.equal(v.test(value), true, value);
  for (const value of allowed) assert.equal(v.test(value), false, value);
  assert.equal(geo.has[0].value, "^KP$");
  const src = new RegExp(`^${lang.source}$`);
  for (const path of ["/", "/booking/", "/routes/hanoi-to-sapa-private-transfer/"]) assert.equal(src.test(path), true, path);
  for (const path of ["/unavailable/", "/unavailable/Maintenance%20HLT.png", "/assets/index.js", "/favicon.ico", "/robots.txt"]) assert.equal(src.test(path), false, path);
});

for (const landing of ["landing-sapa", "landing-halong"]) {
  test(`${landing} blocks the five languages (server and browser) and CN, LA, KH, MM by country`, async () => {
    const vercel = JSON.parse(await read(`${landing}/vercel.json`));
    const lang = new RegExp(vercel.redirects.find((r) => r.has[0].key === "accept-language").has[0].value);
    for (const value of blocked) assert.equal(lang.test(value), true, value);
    for (const value of allowed) assert.equal(lang.test(value), false, value);
    const geo = new RegExp(vercel.redirects.find((r) => r.has[0].key === "x-vercel-ip-country").has[0].value);
    for (const c of ["CN", "LA", "KH", "MM"]) assert.equal(geo.test(c), true, c);
    for (const c of ["VN", "US", "KP", "HK", "TH"]) assert.equal(geo.test(c), false, c);
    assert.ok(vercel.redirects.every((r) => r.destination === "/unavailable/" && r.permanent === false));
    const htaccess = await read(`${landing}/public/.htaccess`);
    assert.match(htaccess, /^RewriteCond %\{HTTP:Accept-Language\} \^\\s\*\(\?:vi\|zh\|lo\|km\|my\)\(\?:\[-_;,\]\|\$\) \[NC,OR\]\r?\nRewriteCond %\{HTTP:CF-IPCountry\} \^\(CN\|LA\|KH\|MM\)\$ \[NC\]\r?\nRewriteRule \^ \/unavailable\/index\.html \[L\]/m);
    const { isBlockedBrowserLanguage } = await import(new URL(`../${landing}/src/language-gate.js`, import.meta.url));
    for (const l of ["vi-VN", "zh-CN", "zh-TW", "lo", "km-KH", "my"]) assert.equal(isBlockedBrowserLanguage({ languages: [l, "en"] }), true, l);
    for (const l of ["en-US", "ko-KR", "ms-MY", "th"]) assert.equal(isBlockedBrowserLanguage({ languages: [l, "vi"] }), false, l);
  });
}
