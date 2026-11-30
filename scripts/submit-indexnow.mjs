#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const baseUrl = (process.env.INDEXNOW_BASE_URL || "https://paradigmthreat.net").replace(/\/$/, "");
const host = new URL(baseUrl).host;

function findKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
  for (const dir of [root, join(root, "public")]) {
    if (!existsSync(dir)) continue;
    const match = readdirSync(dir).find((name) => /^[a-f0-9]{32}\.txt$/i.test(name));
    if (!match) continue;
    const key = match.replace(/\.txt$/i, "");
    const body = readFileSync(join(dir, match), "utf8").trim();
    if (body !== key) throw new Error(`Key file ${match} content mismatch.`);
    return key;
  }
  throw new Error("No IndexNow key file in repo root or public/.");
}

async function loadUrls() {
  const sitemapUrl = `${baseUrl}/sitemap.xml`;
  const res = await fetch(sitemapUrl);
  if (!res.ok) throw new Error(`Failed to fetch ${sitemapUrl}: ${res.status}`);
  const xml = await res.text();
  const bare = host.replace(/^www\./, "");
  const allowed = new Set([host, bare, `www.${bare}`]);
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].trim());
  return urls.filter((u) => {
    try { return allowed.has(new URL(u).host); } catch { return false; }
  });
}

const key = findKey();
const keyLocation = `${baseUrl}/${key}.txt`;
let urlList = await loadUrls();
if (!urlList.length) throw new Error(`No same-host URLs for ${host}`);
// IndexNow batch limit is typically 10000; keep a sane batch if huge
const max = Number(process.env.INDEXNOW_MAX_URLS || 10000);
if (urlList.length > max) urlList = urlList.slice(0, max);

const res = await fetch(process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});
const text = await res.text();
console.log(JSON.stringify({ ok: res.ok, status: res.status, host, keyLocation, urlCount: urlList.length, response: text.slice(0, 500) || null }, null, 2));
if (![200, 202].includes(res.status)) process.exit(1);
