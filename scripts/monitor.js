import { catalog } from "./catalog.js";
import { mkdirSync, writeFileSync } from "node:fs";
const root = process.env.SITE_URL;
const sources = [
  ...new Set(catalog.flatMap((x) => x.sources.map((s) => s.url))),
];
const routes = [
  "/",
  "/llms.txt",
  "/feed.xml",
  "/sitemap.xml",
  "/v1/index.json",
  "/v1/setup.json",
  ...catalog.flatMap((x) => [
    "/p/" + x.id + "/",
    "/v1/" + x.id + ".json",
    "/v1/" + x.id + ".md",
  ]),
];
if (root && !/^https:\/\/[a-z0-9.-]+$/.test(root))
  throw Error("SITE_URL necesita un origen HTTPS sin barra final");
const jobs = [...sources, ...(root ? routes.map((p) => root + p) : [])];
const report = [];
async function inspect(url) {
  const site = !!root && url.startsWith(root + "/");
  try {
    const r = await fetch(url, {
      signal: AbortSignal.timeout(14000),
      redirect: "manual",
    });
    let ok = r.ok;
    if (site && ok) {
      const text = await r.text();
      ok = text.length > 25 && !text.includes("localhost:");
      if (url.endsWith("/v1/index.json"))
        ok = ok && JSON.parse(text).items.length === catalog.length;
      if (url.endsWith("/feed.xml")) ok = ok && text.includes("<rss");
    } else await r.body?.cancel();
    report.push({ url, site, status: r.status, ok });
  } catch {
    report.push({ url, site, status: "unreachable", ok: false });
  }
}
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (jobs.length) await inspect(jobs.shift());
  }),
);
mkdirSync("reports", { recursive: true });
writeFileSync(
  "reports/health.json",
  JSON.stringify({ date: new Date(), report }, null, 2),
);
console.log(
  report.length,
  "checks",
  report.filter((r) => !r.ok),
);
for(const r of report.filter(r=>!r.site && !r.ok)) console.warn("::warning::Fuente pendiente de revisión", r.url);
if (report.some((r) => r.site && !r.ok)) process.exitCode = 1;
