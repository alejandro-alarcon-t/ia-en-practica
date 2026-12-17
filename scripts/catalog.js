import {readFileSync,readdirSync} from "node:fs"
import assert from "node:assert/strict"
export const languages=['en','es','zh']
export const topics={setup:['Setup','Entorno','工作环境'],agents:['Agents','Agentes','智能体'],evaluation:['Evaluation','Evaluación','评估'],knowledge:['Knowledge','Conocimiento','知识管理'],product:['Product','Producto','产品']}
const exact=(obj,keys)=>assert.deepEqual(Object.keys(obj).sort(),[...keys].sort())
function str(s){assert(typeof s==='string'&&s.trim()&&s.length<=2500&&!/[<>\x00-\x1f]/.test(s))}
export function validate(x){
 const measured=Object.hasOwn(x,'experiment')
 exact(x,['id','date','category','minutes','sources','locales',...(measured?['experiment']:[]),...(Object.hasOwn(x,'updates')?['updates']:[])])
 if(measured){
  const e=x.experiment
  exact(e,['revision','report','script','runs'])
  assert(/^[a-f0-9]{40,64}$/.test(e.revision))
  const path='https://agentdrills.vercel.app/evidence/'+x.id+'/'
  assert.equal(e.report,path+'results.json')
  assert.equal(e.script,path+'reproduce.py')
  assert(Array.isArray(e.runs)&&e.runs.length>=2)
  for(const r of e.runs){
   exact(r,['command','passed','total','canonical'])
   str(r.command)
   assert(Number.isInteger(r.passed)&&Number.isInteger(r.total)&&r.passed>=0&&r.passed<=r.total&&r.total>0)
   assert.equal(typeof r.canonical,'boolean')
  }
 }
 str(x.id);assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id)&&!['index','setup','sources','checkup','benchmark'].includes(x.id))
 assert(new Date(x.date).toISOString().slice(0,10)===x.date)
 assert(Number.isInteger(x.minutes)&&x.minutes>0&&x.minutes<=60)
 assert(Object.hasOwn(topics,x.category))
 assert(Array.isArray(x.sources)&&x.sources.length)
 for(const s of x.sources){exact(s,['author','title','url']);Object.values(s).forEach(str);const u=new URL(s.url);assert(u.protocol==='https:'&&!u.username&&!u.password)}
 if(Object.hasOwn(x,'updates')){
  assert(Array.isArray(x.updates)&&x.updates.length>0)
  let last=x.date
  for(const entry of x.updates){
   exact(entry,['date','source','text'])
   assert(new Date(entry.date).toISOString().slice(0,10)===entry.date&&entry.date>=last)
   last=entry.date
   assert(x.sources.some(s=>s.url===entry.source))
   exact(entry.text,languages)
   Object.values(entry.text).forEach(str)
   assert(/\p{Script=Han}/u.test(entry.text.zh))
  }
 }
 exact(x.locales,languages)
 for(const lang of languages){
 const t=x.locales[lang]
 const keys=['title','summary','input','idea','prompt','success','limit']
 const long=Object.hasOwn(x.locales.en,'story')
 const weekly=Object.hasOwn(x.locales.en,'weekly')
 if(weekly){
  exact(t.weekly,['subject','opening','try','prompt','check'])
  for(const field of Object.values(t.weekly)){
   str(field)
   if(lang==='zh')assert(/\p{Script=Han}/u.test(field))
  }
  assert(t.weekly.subject.length<=140)
 }
 exact(t,[...keys,'steps','tags',...(weekly?['weekly']:[]),...(long?['story']:[])]);keys.forEach(k=>str(t[k]))
 if(measured)assert(long)
 if(long){
  const s=t.story
  exact(s,['opening','sections','example',...(measured?['notes']:[])])
  const prose=value=>{str(value);if(lang==='zh')assert(/\p{Script=Han}/u.test(value))}
  prose(s.opening);prose(s.example)
  assert(Array.isArray(s.sections)&&s.sections.length>=2)
  assert.equal(s.sections.length,x.locales.en.story.sections.length)
  for(const section of s.sections){
   exact(section,['heading','paragraphs']);prose(section.heading)
   assert(Array.isArray(section.paragraphs)&&section.paragraphs.length)
   section.paragraphs.forEach(prose)
  }
  if(measured){
   assert(Array.isArray(s.notes)&&s.notes.length===x.experiment.runs.length)
   s.notes.forEach(prose)
  }
 }
 for(const list of [t.steps,t.tags]){assert(Array.isArray(list)&&list.length);list.forEach(str)}
 assert(t.steps.length===x.locales.en.steps.length)
 if(x.category==='setup')assert(({en:/read.only/i,es:/solo lectura/i,zh:/只读/})[lang].test(t.prompt))
 if(lang==='zh')assert([...keys.map(k=>t[k]),...t.steps].every(s=>/\p{Script=Han}/u.test(s)))
 }
 assert.equal(new Set(languages.map(l=>x.locales[l].prompt)).size,3)
 return x
}
const folder=new URL('../content/',import.meta.url)
export const records=readdirSync(folder).filter(n=>n.endsWith('.json')).map(n=>{
 const x=validate(JSON.parse(readFileSync(new URL(n,folder),'utf8')))
 assert.equal(n,x.id+'.json');return x
}).sort((a,b)=>b.date.localeCompare(a.date)||Number(!!b.experiment)-Number(!!a.experiment)||Number(!!b.locales.en.story)-Number(!!a.locales.en.story)||Number(b.category==='setup')-Number(a.category==='setup')||Number(b.id==='skill-audit')-Number(a.id==='skill-audit')||a.id.localeCompare(b.id))
export function catalog(lang='en'){
 assert(languages.includes(lang))
 return records.map(({locales,updates,...base})=>({...base,...(updates?{updates:updates.map(u=>({...u,text:u.text[lang]}))}:{}),language:lang,topic:topics[base.category][languages.indexOf(lang)],...locales[lang]}))
}
const editions=records.filter(x=>x.locales.en.weekly)
assert(editions.length&&new Set(editions.map(x=>x.date)).size===editions.length)
for(const lang of languages)assert(records.length&&new Set(catalog(lang).map(x=>x.title)).size===records.length)
export function search(q='',lang='en'){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 const terms=norm(q).trim().split(/\s+/)
 return catalog(lang).filter((x,i)=>terms.every(w=>norm(JSON.stringify(records[i])+' '+x.topic).includes(w)))
}
