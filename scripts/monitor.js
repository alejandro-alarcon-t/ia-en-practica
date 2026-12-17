import { records as catalog, languages } from "./catalog.js";
import { mkdirSync, writeFileSync } from "node:fs";
import {challenge} from '../public/benchmark.js'
const root = process.env.SITE_URL;
const sources = [
  ...new Set(catalog.flatMap((x) => x.sources.map((s) => s.url))),
];
const discovery='/.well-known/agent-skills/'
const evidence = new Map(catalog.filter(x=>x.experiment).flatMap(({experiment:e})=>
  [e.report,e.script].map(url=>[new URL(url).pathname,e.revision])))
const routes = ['/doctor.js','/doctor-ui.js','/doctor-copy.js','/benchmark.js','/benchmark-ui.js','/checkup.js','/checkup-ui.js',...evidence.keys(),discovery+'index.json',discovery+'agent-drills/SKILL.md','/llms.txt','/sitemap.xml','/robots.txt', ...languages.flatMap(l=>[
 '','agents-md-doctor/','v1/doctor.json','benchmark/','v1/benchmark.json','checkup/','changes/','v1/checkup.json','v1/sources.json','setup-audit/','agents/','labs/','privacy/','labs/batch/','labs/sponsor/','labs/teams/','subscribe/','llms.txt','feed.xml','weekly.xml','v1/index.json','v1/setup.json',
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
      if(url.endsWith('/benchmark.js')||url.endsWith('/benchmark-ui.js')){
        const {readFileSync}=await import('node:fs')
        ok &&= text===readFileSync('public'+new URL(url).pathname,'utf8')
      }
      if(url.endsWith('/agents-md-doctor/'))ok &&= text.includes('/doctor-ui.js')
      if(url.endsWith('/v1/doctor.json'))ok &&= JSON.parse(text).rules.length===7
      if(url.endsWith('/benchmark/'))ok &&= text.includes('id="bench-form"')&&text.includes('/benchmark-ui.js')
      if(url.endsWith('/v1/benchmark.json'))ok &&= JSON.stringify(JSON.parse(text))===JSON.stringify(challenge(new URL(url).pathname.split('/')[1]))
      if(url.endsWith('/checkup/'))ok &&= text.includes('id="check-form"')&&text.includes('/checkup-ui.js')
      if(url.endsWith('/v1/checkup.json'))ok &&= JSON.parse(text).questions.length===5
      if(url.endsWith('/v1/sources.json'))ok &&= new Set(JSON.parse(text).sources.flatMap(s=>s.drills.map(d=>d.id))).size===catalog.length
      if (url.endsWith("/v1/index.json"))
        ok = ok && JSON.parse(text).items.length === catalog.length;
      if (url.endsWith("/v1/setup.json")) ok=ok&&JSON.parse(text).items.length===catalog.filter(x=>x.category==='setup').length;
      const revision=evidence.get(new URL(url).pathname)
      if(revision){
        ok &&= url.endsWith('.json')? JSON.parse(text).commit===revision : text.includes(revision)
      } else if(url.endsWith(discovery+'index.json')){
        const entry=JSON.parse(text).skills[0]
        const target = new URL(entry.url,url)
        if(target.href !== root+discovery+'agent-drills/SKILL.md') throw Error('Unexpected artifact')
        const artifact=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(10000)})
        const bytes=await artifact.arrayBuffer()
        const digest=Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex')
        ok &&= artifact.ok && entry.digest==='sha256:'+digest
      } else if(url.endsWith(".json"))ok=ok&&JSON.parse(text).language===new URL(url).pathname.split('/')[1]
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
      if(url.endsWith('/weekly.xml')){
        const editions=catalog.filter(x=>x.locales.en.weekly)
        ok &&= text.includes('<rss ') && editions.every(x=>text.includes('weekly:'+new URL(url).pathname.split('/')[1]+':'+x.id+'</guid>'))
      }
      if(url.endsWith('/subscribe/'))ok &&= text.includes('feedrabbit.com/subscriptions/new?url='+encodeURIComponent(url.replace(/subscribe\/$/,'weekly.xml')))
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
