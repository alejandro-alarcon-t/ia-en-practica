import {doctorPage} from './doctor-page.js'
import {words as doctorWords} from '../public/doctor-copy.js'
import {ruleIds,maxBytes} from '../public/doctor.js'
import {weeklyPage} from './weekly.js'
import {createHash} from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { catalog, languages } from "./catalog.js";
import { dirname } from "node:path";
const root = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_ENV === "production" ? "https://agentdrills.vercel.app" : process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : "http://localhost:3000"),
).origin;
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
const put = (path, data) => {
  mkdirSync(dirname("dist/" + path), { recursive: true });
  writeFileSync(
    "dist/" + path,
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );
};
// Agent Skills Discovery v0.2.0. Hash the exact bytes delivered by the CDN.
const skillPath='.well-known/agent-skills/'
const skill=readFileSync('skills/agent-drills/SKILL.md','utf8')
const description=JSON.parse(skill.match(/^description: (.+)$/m)[1])
put(skillPath+'agent-drills/SKILL.md',skill)
put(skillPath+'index.json',{
 $schema:'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
 skills:[{name:'agent-drills',description,type:'skill-md',
 url:'./agent-drills/SKILL.md',digest:'sha256:'+createHash('sha256').update(skill).digest('hex')}]
})
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// A tilted torus rendered as a family of cross-sections
put(
  "orbit.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-245 -191 490 382"><g fill="none" stroke="#e94820" stroke-width="1.55" transform="rotate(-26)">${repeat(
    86,
    (i) => {
      const t = (i * Math.PI) / 43;
      return `<ellipse cx="${(135 * Math.cos(t)).toFixed(2)}" cy="${(83 * Math.sin(t)).toFixed(2)}" rx="91" ry="52" transform="rotate(${((i * 360) / 86 + 25).toFixed(2)} ${(135 * Math.cos(t)).toFixed(2)} ${(83 * Math.sin(t)).toFixed(2)})"/>`;
    },
  )}</g></svg>`,
);
function art(i) {
  return `<svg aria-hidden="true" class="tile t${i % 4}" viewBox="0 0 80 66" fill="none" stroke="currentColor" stroke-width="1.4">${repeat(11, (j) => [`<circle cx="${25 + j * 3}" cy="33" r="19"/>`, `<path d="M11 ${40 - j * 2}L40 ${12 + j * 2}L69 ${40 - j * 2}L40 ${55 - j * 2}Z"/>`, `<rect x="22" y="15" width="36" height="36" transform="rotate(${j * 8} 40 33)"/>`, `<ellipse cx="40" cy="33" rx="27" ry="10" transform="rotate(${j * 16} 40 33)"/>`][i % 4])}</svg>`;
}

import {ui} from './ui.js'
import {checkupPage,budgetPanel} from './checkup-page.js'
import {questionnaire,messages,budgetCopy} from '../public/checkup.js'
import {benchmarkPage} from './benchmark-page.js'
import {challenge,copy as benchCopy} from '../public/benchmark.js'
import {lineage} from './lineage.js'
import {discoverPanel,trialBrief} from './discover.js'
const brand='Agent Drills'
const names={en:'EN',es:'ES',zh:'中文'}
const tag=l=>l==='zh'?'zh-Hans':l
const routes=[]
const guidePath='setup-audit/'
const guideIds=['skill-audit','agent-instructions','context-map','verification-map']
function metadata({root,home,lang,path,canonical,title,description,drill,list}){
 const site={'@type':'WebSite','@id':root+'/#website',name:brand,url:root+'/',inLanguage:languages.map(tag)}
 const page={'@type':path?'WebPage':'CollectionPage','@id':canonical+'#page',url:canonical,
   name:title,description,inLanguage:tag(lang),isPartOf:{'@id':site['@id']}}
 const graph=[site,page]
 if(drill){
   const resource={'@type':'LearningResource','@id':canonical+'#drill',url:canonical,
     name:drill.title,description,author:{'@type':'Organization',name:brand,url:root+'/'},
     inLanguage:tag(lang),datePublished:drill.date,dateModified:drill.updates?.at(-1)?.date??drill.date,timeRequired:'PT'+drill.minutes+'M',
     isAccessibleForFree:true,learningResourceType:'exercise',about:drill.topic,
     citation:drill.sources.map(s=>({'@type':'CreativeWork',name:s.title,url:s.url,author:{'@type':['Agent Drills','Qwen Code','QwenLM'].includes(s.author)?'Organization':'Person',name:s.author}}))}
   graph.push(resource)
   page.mainEntity={'@id':resource['@id']}
   page.breadcrumb={'@type':'BreadcrumbList',itemListElement:[
     {'@type':'ListItem',position:1,name:ui[lang].library,item:root+home},
     {'@type':'ListItem',position:2,name:drill.title,item:canonical}]}
 }else if(path==='agents-md-doctor/'){
   page.mainEntity={'@type':'WebApplication',name:'AGENTS.md Doctor',url:canonical,description,
     applicationCategory:'DeveloperApplication',operatingSystem:'Any',inLanguage:tag(lang),isAccessibleForFree:true}
 }else if(!path||path===guidePath){
   page.mainEntity={'@type':'ItemList',itemListElement:list.map((x,i)=>({
     '@type':'ListItem',position:i+1,name:x.title,url:root+home+pathOf(x)}))}
 }
 const json=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
 return `<meta property="og:type" content="website"><meta property="og:site_name" content="Agent Drills"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><script type="application/ld+json">${json}</script>`
}
const href=(l,path='')=>'/'+l+'/'+path
const authors=x=>[...new Set(x.sources.map(s=>s.author))].join(' · ')
const inline=text=>esc(text).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>')
function caseBody(x,u,markdown=false){
 const s=x.story
 if(!s)return ''
 const e=x.experiment
 const parts=[]
 const p=text=>parts.push(markdown?text:'<p>'+inline(text)+'</p>')
 p(s.opening)
 for(const [i,section] of s.sections.entries()){
  parts.push(markdown?'## '+section.heading:'<h2>'+esc(section.heading)+'</h2>')
  section.paragraphs.forEach(p)
  if(i===0&&e){
   const rows=e.runs.map((r,j)=>{
    const score=r.passed+'/'+r.total
    if(markdown)return (j+1)+'. **'+score+'** '+s.notes[j]
    return `<li><span class="score${r.passed===r.total?'':' miss'}">${score}</span><div>${inline(s.notes[j])}</div></li>`
   }).join(markdown?'\n':'')
   parts.push(markdown?'### '+u.observed+'\n\n'+rows:
    `<figure class="evidence"><figcaption>${u.observed} · ${e.revision.slice(0,7)}</figcaption><ol>${rows}</ol></figure>`)
  }
 }
 if(e){
  const files=[[e.report,u.results],[e.script,u.script]]
  parts.push(files.map(([url,label])=>markdown?'['+label+']('+url+')':link(url,label)).join(' · '))
 }
 return parts.join(markdown?'\n\n':'')
}

const recovery = {
  en: ['Choose a problem to browse across all topics', 'Edit search', 'Back to problems'],
  es: ['Elige un problema para explorar todos los temas', 'Editar búsqueda', 'Volver a los problemas'],
  zh: ['选择一个问题，浏览所有主题下的练习', '修改搜索', '返回问题列表']
}

// Only group IDs here. Titles, summaries and destinations come from the current catalog.
const families = [
  {
    en: 'My agent ignores instructions or repeats mistakes',
    es: 'Mi agente ignora instrucciones o repite errores',
    zh: '智能体忽略指令或重复犯错',
    ids: ['codex-repeated-mistakes','agent-instructions','agents-md-byte-limit','enforce-rules']
  },
  {
    en: 'I installed a skill but can’t tell if it runs or helps',
    es: 'Instalé una habilidad y no sé si se usa o si ayuda',
    zh: '安装了技能，却不知道它是否生效或有用',
    ids: ['claude-code-skill-not-triggering','skill-audit','does-my-skill-help']
  },
  {
    en: 'I need to check that the work is done and the site works',
    es: 'Quiero comprobar que el trabajo está hecho y la web funciona',
    zh: '我想确认任务已完成、网站能正常使用',
    ids: ['verification-map','stale-build','browser-demo']
  },
  {
    en: 'The agent loses context, misses files or finds conflicting information',
    es: 'El agente pierde contexto, no encuentra archivos o ve datos contradictorios',
    zh: '智能体丢失上下文、找不到文件或遇到矛盾信息',
    ids: ['context-map','qwen-context','living-wiki']
  },
  {
    en: 'A model change or another review may have made things worse',
    es: 'Tras cambiar de modelo o repetir la revisión, el resultado parece peor',
    zh: '更换模型或反复审查后，结果似乎变差了',
    ids: ['model-evals','codex-review-loop']
  },
  {
    en: 'I need to prevent duplicate orders or repeated daily tasks',
    es: 'Quiero evitar pedidos duplicados o tareas diarias repetidas',
    zh: '我想避免订单重复或日常任务重复执行',
    ids: ['duplicate-orders','daily-routines']
  }
]

function problemGroups(lang, items, local) {
  const remaining = new Map(items.map(item => [item.id, item]))
  const groups = families.map(family => {
    const links = family.ids.map(id => {
      const item = remaining.get(id)
      if (!item) throw new Error('Unknown or repeated practice: ' + id)
      remaining.delete(id)
      return `<li>${local(pathOf(item), esc(item.title))}<p>${esc(item.summary)}</p></li>`
    })
    return `<details name="problem" class="problem">
      <summary>${esc(family[lang])} (${links.length})</summary>
      <ul>${links.join('')}</ul>
      <button data-back type="button">${recovery[lang][2]}</button>
    </details>`
  })
  if (remaining.size) throw new Error('Missing problem family: ' + [...remaining.keys()].join(', '))
  return groups.join('')
}
const pathOf=x=>'drills/'+x.id+'/'
const link=(path,label)=>`<a href="${path}">${label}</a>`
const offers=[['teams','49 €','one'],['batch','9 €','month'],['sponsor','150 €','issue']]
for(const lang of languages){
 const u=ui[lang],items=catalog(lang),home=href(lang),c=messages[lang]
 const local=(path,label)=>link(home+path,label)
 const save=(path,data)=>put(lang+'/'+path,data)
 const format=x=>x.experiment?u.experiment:x.story?u.caseStudy:''
 const heading=u.pageTitle+' · '+brand
 function page(path,title,description,body,drill){
 const canonical=root+home+path
 const indexed=!path.startsWith('labs/')
 if(indexed) routes.push(canonical)
 const meta=indexed?metadata({root,home,lang,path,canonical,title,description,drill,list:path===guidePath?setup:items}):'<meta name="robots" content="noindex,follow">'
 const alternate=languages.map(l=>`<link rel="alternate" hreflang="${tag(l)}" href="${root+href(l,path)}">`).join('')
 const switcher=languages.map(l=>`<a lang="${tag(l)}" hreflang="${tag(l)}" ${l===lang?'aria-current="page"':''} href="${href(l,path)}">${names[l]}</a>`).join('')
 save(path+'index.html',`<!doctype html><html lang="${tag(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}">${meta}<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css"><link rel="alternate" type="application/rss+xml" href="${home}feed.xml"><link rel="alternate" type="application/rss+xml" title="Agent Drills Weekly" href="${home}weekly.xml"><link rel="canonical" href="${canonical}">${alternate}<link rel="alternate" hreflang="x-default" href="${root+href('en',path)}"><script defer src="/app.js"></script><script defer src="/analytics.js"></script></head><body data-lang="${lang}" data-copy-ok="${u.copied}" data-copy-error="${u.manual}">
 <header><a class="brand" href="${home}"><img src="/mark.svg" width="36" alt="">${brand}</a>
 <nav>${local('#library',u.library)}${local('checkup/',c.nav)}${local('agents/',u.agents)}<a class="rss" href="${home}subscribe/">${u.subscribe}</a></nav><div class="langs">${switcher}</div></header>
 <main>${body}</main><footer><b>${brand}</b>${local('labs/',u.plans)}${local('benchmark/','Benchmark')}${local('changes/',u.updates)}${local('privacy/',u.privacy)}${local('llms.txt','llms.txt')}${local('v1/index.json','JSON')}${local('feed.xml','RSS')}</footer></body></html>`)
 }
 const back=`<a class="back" href="${home}#library">${u.back}</a>`
 const copy=(text,label,id)=>`<aside><button data-copy="#clip" data-item="${id}">${label}</button><pre id="clip">${esc(text)}</pre></aside>`
 const setup=items.filter(x=>x.category==='setup')
 const guideLink=`<a class="guide-link" href="${home+guidePath}">${u.guideLabel} →</a>`
 const budget=budgetCopy[lang]
 const budgetPath='drills/agents-md-byte-limit/'
 const budgetLink='<p class="doctor-link">'+local(budgetPath,budget.link+' →')+'</p>'
 const doctor=doctorWords[lang]
 const doctorLink=`<a class="doctor-link" href="${home}agents-md-doctor/">${doctor.title} →</a>`
 page('agents-md-doctor/','AGENTS.md Doctor · '+doctor.title,doctor.intro,doctorPage(lang))
 save('v1/doctor.json',{version:1,language:lang,mode:'local_only',engine:'local-rules',engineVersion:'1.1.0',model:null,inferenceCostUsd:0,maxBytes,limitations:doctor.limit,
   url:root+home+'agents-md-doctor/',rules:ruleIds.map((id,i)=>({id,kind:i<4?'coverage':'warning',title:doctor.rules[id][0],tip:doctor.rules[id][1]}))})
 const topics=[...new Set(items.map(x=>x.topic))]
 page('',heading,u.desc,`<section class="hero"><div><small><i></i> ${u.field}</small><h1>${u.hero}</h1><p>${u.desc}</p>${budgetLink}<ul class="entry-points">${['agent-instructions','skill-audit','verification-map'].map((id,i)=>'<li>'+local(pathOf({id}),u.starts[i]+' →')+'</li>').join('')}</ul></div><img src="/orbit.svg" alt=""></section>
 <section id="library">${discoverPanel(lang,items)}<div class="bar"><h2>${u.drills} <sup id="count" aria-live="polite">${String(items.length).padStart(2,'0')}</sup></h2>
 <label><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input id="search" type="search" aria-label="${u.search}" placeholder="${u.search}"></label></div>
 <div class="filters">${['',...topics].map(t=>`<button data-filter="${esc(t)}" aria-pressed="${!t}">${esc(t||u.all)}</button>`).join('')}</div>
 ${items.map((x,i)=>`<a href="${home+pathOf(x)}" class="row" data-category="${x.category}" data-topic="${esc(x.topic)}" data-words="${esc([x.id,x.title,x.summary,x.topic,authors(x),...x.sources.map(source=>source.title),...languages.flatMap(l=>catalog(l)[i].tags)].join(' '))}">${art(i)}<div><small>${x.story?`<span class="edition">${format(x)}</span> `:""}${esc(x.topic)} &nbsp; / &nbsp; ${x.minutes} ${u.mins}</small><h3>${esc(x.title)}</h3><span>${esc(x.summary)}</span></div><div class="by">${esc(authors(x))}</div><b><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 19 19 3M4 3H19V18"/></svg></b></a>`).join('')}
 <div id="empty" hidden>
   <p><span id="no-match">${u.empty}</span> <button id="edit-search">${recovery[lang][1]}</button> <button id="reset">${u.reset}</button></p>
   <h3 id="by-problem">${recovery[lang][0]}</h3>
   ${problemGroups(lang, items, local)}
 </div>
 ${guideLink} · ${doctorLink}</section>`)
 const index=lineage(items,root+home)
 save('v1/sources.json',{language:lang,...index})
 save('v1/checkup.json',questionnaire(lang))
 const bench=benchCopy[lang]
 save('v1/benchmark.json',challenge(lang))
 page('benchmark/',bench.title+' · Agent Benchmark',bench.intro,benchmarkPage(lang,esc))
 page('checkup/','Agent Checkup · '+c.title,c.intro,checkupPage(lang)+budgetLink+doctorLink+`<p class="bench-link">${local('benchmark/','Agent Benchmark · '+bench.title+' →')}</p>`)
 page('changes/',u.updates+' · '+brand,u.history,`<article>${back}<small>Agent Drills</small><h1>${u.updates}</h1>
 <p>${u.history}</p>
 ${index.updates.map(e=>`<section class="revision"><small>${e.date}</small><h2>${local(pathOf(e.drill),esc(e.drill.title))}</h2><p>${esc(e.text)}</p>${link(esc(e.source),u.sources)}</section>`).join('')}
 <h2>${u.sourceMap}</h2>${local('v1/sources.json','JSON')}
 ${index.sources.map(s=>`<details class="source"><summary>${esc(s.author)} · ${esc(s.title)} (${s.drills.length})</summary><ul>${s.drills.map(d=>'<li>'+local(pathOf(d),esc(d.title))+'</li>').join('')}</ul>${link(esc(s.url),u.sources)}</details>`).join('')}
 </article>`)
 const extra=setup.filter(x=>!guideIds.includes(x.id))
 page(guidePath,u.guideTitle+' · '+brand,u.guideIntro,`<article>${back}<small>${u.guideLabel}</small><h1>${u.guideTitle}</h1>
 <p class="answer" id="answer">${u.guideIntro}</p><p><b>${u.readonly}</b></p>
 ${doctorLink}<ul class="guide-list">${guideIds.map((id,i)=>{const drill=setup.find(x=>x.id===id);return `<li><b>${u.symptoms[i]}</b>${local(pathOf(drill),esc(drill.title))}</li>`}).join('')}</ul>
 <h2 id="example">${u.exampleAudit}</h2><p>${u.exampleBody}</p>
 <h2 id="baseline">${u.measure}</h2><p>${u.baseline}</p>
 ${extra.length?`<h2>${u.more}</h2>${extra.map(x=>local(pathOf(x),esc(x.title))).join('<br>')}`:''}
 <p>${local('labs/',u.survey+' →')}</p><hr>${local('agents/',u.agents)} · ${local('v1/setup.json','JSON')}</article>`)
 for(const x of items){
 const trial=trialBrief(lang,x)
 const follow={'agent-instructions':'enforce-rules','skill-audit':'agent-instructions','verification-map':'stale-build'}
 const next=items.find(y=>y.id===follow[x.id])||items.find(y=>y!==x&&x.category===y.category)||items.find(y=>y!==x)
 const links=x.sources.map(s=>link(esc(s.url),esc(s.author+' · '+s.title))).join('<br>')
 page(pathOf(x),x.title+' · '+brand,x.summary,`<article>${back}<small>${x.story?`<span class="edition">${format(x)}</span> `:""}${x.topic} / ${x.minutes} ${u.mins} / ${x.date}</small><h1>${esc(x.title)}</h1><p class="answer" id="answer">${esc(x.summary)}</p>${x.id==='agent-instructions'?budgetLink:x.id==='agents-md-byte-limit'?budgetPanel(budget):''}${x.story?`<a class="skip-case" href="#steps">${u.toPrompt} ↓</a>`+caseBody(x,u):""}<h2 id="method">${u.method}</h2><p>${esc(x.idea)}</p><h2 id="input">${u.input}</h2>${esc(x.input)}
 ${x.category==='setup'?'<p><b>'+u.readonly+'</b></p>':''}<h2 id="steps">${u.steps}</h2><ol>${x.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${trial?`<p>${esc(trial.intro)}</p>`:""}${copy(trial?.text??x.prompt,trial?.label??u.copy,x.id)}${x.story?`<h2>${u.example}</h2><p>${inline(x.story.example)}</p>`:""}
 <h2 id="success">${u.success}</h2>${esc(x.success)}<p><b>${u.limit}</b> · ${esc(x.limit)}</p>
 ${x.updates?`<h2>${local("changes/",u.updates)}</h2>`+x.updates.map(e=>`<p><small>${e.date}</small> · ${esc(e.text)} ${link(esc(e.source),"↗")}</p>`).join(""):""}<h2 id="sources">${u.sources}</h2>${links}<p>${x.experiment?u.measured:u.original}</p><span class="formats">${local('v1/'+x.id+'.json','JSON')} · ${local('v1/'+x.id+'.md','Markdown')}</span>${next?`<hr>${u.next} · ${local(pathOf(next),esc(next.title))}`:''}${x.category==='setup'?guideLink:''}<p class="weekly-link">${local('subscribe/','Agent Drills Weekly · '+u.subscribe+' →')}</p></article>`,x)
 save('v1/'+x.id+'.json',x)
 save('v1/'+x.id+'.md',['# '+x.title,x.date,root+home+pathOf(x),x.summary,...(x.story?[caseBody(x,u,true)]:[]),'## '+u.method,x.idea,'## '+u.input,x.input,'## '+u.steps,x.steps.map((s,i)=>i+1+'. '+s).join('\n'),'## '+u.prompt,x.prompt,...(x.story?['## '+u.example,x.story.example]:[]),'## '+u.success,x.success,'## '+u.limit,x.limit,...(x.updates?['## '+u.updates,...x.updates.map(e=>e.date+' · '+e.text+' '+e.source)]:[]),'## '+u.sources,...x.sources.map(s=>`- [${s.author} — ${s.title}](${s.url})`)].join('\n\n'))
 }
 save('v1/index.json',{version:1,language:lang,items:items.map(x=>({...x,href:root+home+pathOf(x)}))})
 save('v1/setup.json',{version:1,language:lang,mode:'read_only',requires:'user_selected_redacted_input',forbidden:['secrets','unapproved_history','network_calls','command_execution','file_changes'],output:['diagnosis','evidence','reversible_change','baseline','retest','stop_condition'],rotation:'floor(unix_seconds / 86400) % items.length',items:setup})
 save('llms.txt',`# ${brand}\n\n> ${u.desc}\n\n[${u.guideTitle}](${root+home+guidePath})\n\n## API\n- [${budget.link}](${root+home}v1/agents-md-byte-limit.md) · MCP instruction_budget\n- [AGENTS.md Doctor](${root+home}v1/doctor.json)\n- [Agent Benchmark](${root+home}v1/benchmark.json) · MCP agent_benchmark\n- [Agent Checkup](${root+home}v1/checkup.json) · MCP agent_checkup\n- [${u.sourceMap}](${root+home}v1/sources.json)\n- [Agent Skills](${root}/${skillPath}index.json)\n- [${u.setup}](${root+home}v1/setup.json)\n- [JSON](${root+home}v1/index.json)\n- [${u.agents}](${root+home}agents/)\n- MCP: ${root}/api/mcp (language="${lang}")\n\n## ${u.drills}\n`+items.map(x=>`- [${x.title}](${root+home}v1/${x.id}.md): ${x.summary}`).join('\n'))

 page('agents/',u.apiTitle+' · '+brand,u.api,`<article>${back}<small>API / v1</small><h1>${u.agents}</h1><p>${u.api}</p>${doctorLink} · ${local('v1/doctor.json','Doctor JSON')}<br>${local('llms.txt','llms.txt')} · ${local('v1/index.json','JSON')}${copy(`curl -fsSL ${root+home}v1/index.json | jq '.items[] | {id,title,tags}'`,u.copyquery,'api')}<h2>${u.install}</h2><p>${u.installNote}</p>${link('/'+skillPath+'agent-drills/SKILL.md','SKILL.md')} · ${link('/'+skillPath+'index.json','JSON')}<pre>npx skills add ${root} --skill agent-drills</pre><h2>${u.setup}</h2>${local('v1/setup.json','setup.json')}<p>${u.how}</p><h2>${u.mcp}</h2><code>${root}/api/mcp</code><p>${u.protocol}</p><pre>{"name":"search_experiments","arguments":{"language":"${lang}","query":"skills"}}</pre><pre>{"name":"get_experiment","arguments":{"language":"${lang}","id":"skill-audit"}}</pre><p>${link('https://github.com/alejandro-alarcon-t/ia-en-practica',u.local)}</p><h2>${local('checkup/','Agent Checkup')}</h2><p>${u.checkAPI}</p>${local('v1/checkup.json','JSON')} · ${local('v1/sources.json',u.sourceMap)}<pre>{"name":"agent_checkup","arguments":{"language":"${lang}","counts":{"verification-map":2,"stale-build":0,"agent-instructions":1,"context-map":null,"skill-audit":0}}}</pre><h2>${local(budgetPath,budget.link)}</h2><pre>{"name":"instruction_budget","arguments":{"language":"${lang}","selection":"yes","prior":30720,"end":2560,"cap":32768}}</pre><h2 id="benchmark">${local('benchmark/','Agent Benchmark')}</h2><p>${bench.intro} ${bench.warning}</p>${local('v1/benchmark.json','JSON')}<pre>{"name":"agent_benchmark","arguments":{"language":"${lang}"}}</pre><p>${bench.api}</p><h2>${u.example}</h2>${local('v1/skill-audit.json','JSON')} · ${local('v1/skill-audit.md','Markdown')}</article>`)
 const weekly=weeklyPage({lang,items,root,home,esc,back})
 save('weekly.xml',weekly.xml)
 page('subscribe/','Agent Drills Weekly · '+u.subscribe,weekly.intro,weekly.html+`<h2>RSS · ${u.library}</h2><p>${u.rss}</p>${copy(root+home+'feed.xml',u.copyurl,'rss')}${local('feed.xml',u.open)}</article>`)
 page('privacy/',u.privacy+' · '+brand,u.data,`<article>${back}<h1>${u.privacy}</h1><p>${u.data}</p><p>${u.checkPrivacy}</p><p>AGENTS.md Doctor · ${doctor.privacy} ${doctor.feedback[5]}</p><p>${weekly.privacy}</p>${link('https://vercel.com/docs/analytics/privacy-policy','Vercel Web Analytics')}</article>`)
 for (const [id,price,term] of offers) {
 page('labs/'+id+'/',u[id]+' · '+brand,u[id+'Desc'],`<article>${back}<small>${u.plans}</small><h1>${u[id]}</h1><p>${u[id+'Desc']}</p><strong>${price} / ${u[term]}</strong><p id="receipt" data-offer="${id}" hidden>${u.thanks}</p><p>${u.intro}</p><h2>${u.example}</h2>${local(pathOf(items.find(x=>x.id===({teams:'skill-audit',batch:'model-evals',sponsor:'daily-routines'})[id])),u.steps)}<hr>${local('labs/',u.plans)}</article>`)
 }
 page('labs/',u.plans+' · '+brand,u.intro,`<article>${back}<small>${u.plans}</small><h1>${u.labtitle}</h1><p>${u.intro}</p>${offers.filter(([id])=>id==='teams').map(([id,price,term])=>`<section class="offer"><h2>${u[id]}</h2><strong>${price} / ${u[term]}</strong><p>${u[id+'Desc']}</p><button data-vote="${id}" data-ok="${u.thanks}" data-error="${u.decline}">${u.vote}</button><p role="status"></p></section>`).join('')}</article>`)
 save('feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${heading}</title><link>${root+home}</link><description>${u.desc}</description><language>${tag(lang)}</language>${items.map(x=>`<item><title>${esc(x.title)}</title><link>${root+home+pathOf(x)}</link><guid isPermaLink="false">agentdrills:${lang}:${x.id}</guid><pubDate>${new Date(x.date).toUTCString()}</pubDate><description>${esc(x.summary)}</description></item>`).join('')}</channel></rss>`)
}
put('index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/en/"><title>Agent Drills</title><a href="/en/">English</a> · <a href="/es/">Español</a> · <a href="/zh/">中文</a></html>')
put('llms.txt','# Agent Drills\n\n'+languages.map(l=>'- ['+ui[l].field+']('+root+href(l,'llms.txt')+')').join('\n')+'\n\nMCP: '+root+'/api/mcp')
put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+root+'/sitemap.xml')
put('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(p=>'<url><loc>'+p+'</loc></url>').join('')+'</urlset>')
