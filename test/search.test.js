import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,languages} from '../scripts/catalog.js'
import {rpc} from '../scripts/rpc.js'

const read=p=>readFileSync('dist/'+p,'utf8')
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
const origin = new URL(urls[0]).origin
const tags={zh:'zh-Hans',es:'es',en:'en'}
test('Discovery excludes offer receipts and lists every canonical once',()=>{
 assert.equal(urls.length, languages.length*(catalog().length+9))
 assert.equal(new Set(urls).size,urls.length)
 assert(read('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'))
 for(const url of urls) {
   const path=new URL(url).pathname
   assert(!path.includes('/labs/'))
   const html=read(path.slice(1)+'index.html')
   assert.equal(html.match(/<h1>/g).length,1)
   assert(html.includes('rel="canonical" href="'+url+'"'))
   assert(!html.includes('noindex'))
   const rest=path.slice(4)
   for(const [lang,tag] of Object.entries({...tags,'x-default':'x-default'})){
     const alt=origin+'/'+(lang==='x-default'?'en':lang)+'/'+rest
     assert(urls.includes(alt))
     assert(html.includes('hreflang="'+tag+'" href="'+alt+'"'))
   }
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
   assert(graph.some(x=>x.url===url&&x.inLanguage===tags[path.slice(1,3)]))
 }
})
for(const lang of languages)test('Visible answers, original sources and permanent links · '+lang,()=>{
 const items=catalog(lang)
 const guide=read(lang+'/setup-audit/index.html')
 assert(read(lang+'/index.html').includes('/'+lang+'/setup-audit/'))
 for(const id of ['','batch/','teams/','sponsor/'])assert(read(lang+'/labs/'+id+'index.html').includes('noindex,follow'))
 for(const x of items){
   const path=lang+'/drills/'+x.id+'/'
   const html=read(path+'index.html')
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
   const drill=graph.find(a=>a['@type']==='LearningResource')
   assert.equal(drill.name,x.title)
   assert.equal(drill.description,x.summary)
   assert.equal(drill.url,origin+'/'+path)
   assert.deepEqual(drill.citation.map(s=>s.url),x.sources.map(s=>s.url))
   assert.equal(html.match(/id="answer">([^<]+)</)[1],x.summary.replaceAll('&','&amp;').replaceAll('"','&quot;'))
   assert(/[?？]$/.test(x.title))
   assert(html.includes('id="sources"'))
   const md=read(lang+'/v1/'+x.id+'.md')
   assert(md.includes(drill.url)&&md.includes(x.summary))
   if(x.category==='setup')assert(guide.includes('/'+path))
   const data=rpc({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'get_experiment',arguments:{id:x.id,language:lang}}})
   assert(JSON.parse(data.result.content[0].text).href.endsWith('/'+path))
 }
})
test('Skill discovery v0.2, matching digest and public examples',async()=>{
 const base='.well-known/agent-skills/'
 const index=JSON.parse(read(base+'index.json'))
 assert.equal(index.$schema,'https://schemas.agentskills.io/discovery/0.2.0/schema.json')
 const [entry]=index.skills
 assert.equal(entry.name,'agent-drills')
 assert.equal(entry.type,'skill-md')
 const skill=read(base+entry.url)
 assert.equal(skill,readFileSync('skills/agent-drills/SKILL.md','utf8'))
 const {createHash}=await import('node:crypto')
 assert.equal(entry.digest,'sha256:'+createHash('sha256').update(skill).digest('hex'))
 for(const l of languages){
   assert(read(l+'/agents/index.html').includes(' --skill agent-drills'))
   assert(read(l+'/llms.txt').includes(base+'index.json'))
   for(const slug of ['agent-instructions','verification-map','skill-audit','context-map']){
     const path=l+'/v1/'+slug+'.md'
     assert(skill.includes('https://agentdrills.vercel.app/'+path))
     assert(read(path).length>100)
   }
 }
})
test('Published experiment agrees with the archived run',()=>{
 const evidence=JSON.parse(read('evidence/stale-build/results.json'))
 const drill=catalog().find(x=>x.id==='stale-build')
 assert.equal(drill.experiment.revision,evidence.commit)
 assert(read('evidence/stale-build/reproduce.py').includes(evidence.commit))
 assert.deepEqual(drill.experiment.runs,evidence.runs.map(r=>({
  command:r.command,passed:r.checks.pass,total:r.checks.tests,canonical:r.canonical
 })))
 const [first,stale,clean,restored]=evidence.runs
 assert.equal(first.htmlSHA256,stale.htmlSHA256)
 assert.equal(stale.generatorSHA256,clean.generatorSHA256)
 assert.notEqual(stale.htmlSHA256,clean.htmlSHA256)
 assert.equal(first.htmlSHA256,restored.htmlSHA256)
 assert.deepEqual(evidence.runs.map(r=>r.checks.fail),[0,0,1,0])
})
test('Case studies have matching sections, examples and evidence in all formats',async()=>{
 const {records,validate}=await import('../scripts/catalog.js')
 const broken=structuredClone(records.find(x=>x.id==='stale-build'))
 broken.locales.zh.story.notes.pop()
 assert.throws(()=>validate(broken))
 for(const l of languages){
   const stories=catalog(l).filter(x=>x.story)
   assert(stories.length>=2)
   for(const x of stories){
     const html=read(l+'/drills/'+x.id+'/index.html')
     const markdown=read(l+'/v1/'+x.id+'.md')
     assert(html.includes('href="#steps"'))
     for(const s of x.story.sections){
        assert(html.includes(s.heading.replaceAll('&','&amp;').replaceAll('"','&quot;')))
        assert(markdown.includes(s.heading))
     }
     assert(markdown.includes(x.story.example))
     if(x.experiment) {
       assert(html.includes('19/20')&&markdown.includes(x.experiment.report))
       assert(html.includes(x.experiment.script))
     }
   }
 }
})
