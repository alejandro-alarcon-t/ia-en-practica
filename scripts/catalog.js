import {readFileSync,readdirSync} from "node:fs"
import assert from "node:assert/strict"
export const languages=['en','es','zh']
export const topics={setup:['Setup','Entorno','工作环境'],agents:['Agents','Agentes','智能体'],evaluation:['Evaluation','Evaluación','评估'],knowledge:['Knowledge','Conocimiento','知识管理'],product:['Product','Producto','产品']}
const exact=(obj,keys)=>assert.deepEqual(Object.keys(obj).sort(),[...keys].sort())
function str(s){assert(typeof s==='string'&&s.trim()&&s.length<=2500&&!/[<>\x00-\x1f]/.test(s))}
export function validate(x){
 exact(x,['id','date','category','minutes','sources','locales'])
 str(x.id);assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id)&&!['index','setup'].includes(x.id))
 assert(new Date(x.date).toISOString().slice(0,10)===x.date)
 assert(Number.isInteger(x.minutes)&&x.minutes>0&&x.minutes<=60)
 assert(Object.hasOwn(topics,x.category))
 assert(Array.isArray(x.sources)&&x.sources.length)
 for(const s of x.sources){exact(s,['author','title','url']);Object.values(s).forEach(str);const u=new URL(s.url);assert(u.protocol==='https:'&&!u.username&&!u.password)}
 exact(x.locales,languages)
 for(const lang of languages){
 const t=x.locales[lang]
 const keys=['title','summary','input','idea','prompt','success','limit']
 exact(t,[...keys,'steps','tags']);keys.forEach(k=>str(t[k]))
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
}).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.category==='setup')-Number(a.category==='setup')||Number(b.id==='skill-audit')-Number(a.id==='skill-audit')||a.id.localeCompare(b.id))
export function catalog(lang='en'){
 assert(languages.includes(lang))
 return records.map(({locales,...base})=>({...base,language:lang,topic:topics[base.category][languages.indexOf(lang)],...locales[lang]}))
}
for(const lang of languages)assert(records.length&&new Set(catalog(lang).map(x=>x.title)).size===records.length)
export function search(q='',lang='en'){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 const terms=norm(q).trim().split(/\s+/)
 return catalog(lang).filter((x,i)=>terms.every(w=>norm(JSON.stringify(records[i])+' '+x.topic).includes(w)))
}
