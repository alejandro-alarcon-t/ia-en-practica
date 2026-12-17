import { records as catalog, languages } from "./catalog.js";
import { mkdirSync, writeFileSync } from "node:fs";
const root = process.env.SITE_URL;
const sources = [
  ...new Set(catalog.flatMap((x) => x.sources.map((s) => s.url))),
];
const routes = ['/llms.txt','/sitemap.xml','/robots.txt', ...languages.flatMap(l=>[
 '','setup-audit/','agents/','labs/','privacy/','labs/batch/','labs/sponsor/','labs/teams/','subscribe/','llms.txt','feed.xml','v1/index.json','v1/setup.json',
 ...catalog.flatMap(x=>['drills/'+x.id+'/','v1/'+x.id+'.json','v1/'+x.id+'.md'])
 ].map(p=>'/'+l+'/'+p))]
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
      if (url.endsWith("/v1/setup.json")) ok=ok&&JSON.parse(text).items.length===catalog.filter(x=>x.category==='setup').length;
      if(url.endsWith(".json"))ok=ok&&JSON.parse(text).language===new URL(url).pathname.split('/')[1]
      if(url.endsWith('/robots.txt')) ok &&= text.includes('Sitemap: '+root+'/sitemap.xml')
      if(url.endsWith('/sitemap.xml')){
        const locs = [...text.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort()
        const expected = routes.filter(p=>p.endsWith('/')&&!p.includes('/labs/')).map(p=>root+p).sort()
        ok &&= JSON.stringify(locs)===JSON.stringify(expected)
      }
      if(url.endsWith('/')){
        const hidden=url.includes('/labs/')
        ok &&= text.includes('<link rel="canonical" href="'+url+'">') &&
          text.includes('name="robots" content="noindex,follow"')===hidden
        if(!hidden){
          const graph=JSON.parse(text.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
          ok &&= !/noindex/i.test(r.headers.get('x-robots-tag')||'') && graph.some(item=>item.url===url)
          if(url.includes('/drills/'))ok &&= graph.some(item=>item['@type']==='LearningResource'&&item.citation.length)&&text.includes('id="answer"')
        }
      }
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
