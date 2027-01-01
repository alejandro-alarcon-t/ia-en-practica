import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import vm from 'node:vm'

const production='https://agentdrills.vercel.app'
const config=()=>readFileSync('public/analytics.js','utf8')
function bootstrap({origin=production,canonical=production+'/en/',referrer='',href=canonical||origin+'/en/',navigator={},optOut=null,attribution=null,flags=false,storageError=false,windowDnt,existing=false,blockQueue=false,source=config()}={}){
 const window={doNotTrack:windowDnt}
 const loads=[]
 if(existing)window.va=()=>{}
 if(blockQueue)Object.defineProperty(window,'vaq',{get(){throw Error('queue blocked')}})
 const context={
  window, URL, navigator, localStorage:{getItem:key=>{if(storageError)throw Error('blocked');assert(['va-disable','__va_attribution'].includes(key));return key==='va-disable'?optOut:attribution}}, location:{origin,href},
  document:{referrer,createElement:tag=>{assert.equal(tag,'script');return{}},
  head:{appendChild:script=>{loads.push({src:script.src,queued:window.vaq?.length??0,handler:window.vaq?.[0]?.[1]})}},querySelector:selector=>{
   if(selector==='[data-flag-values]')return flags?{}:null
   assert.equal(selector,'link[rel="canonical"]')
   return canonical?{href:canonical}:null
  }},
 }
 let error
 try{vm.runInNewContext(source,context)}catch(e){error=e}
 return {window,loads,error,context}
}
function beforeSend(options){
 const {window,error}=bootstrap(options)
 assert.ifError(error)
 assert.equal(window.vaq.length,1)
 const [event,handler]=window.vaq[0]
 assert.equal(event,'beforeSend')
 return handler
}
const view=url=>({type:'pageview',url})

test('Analytics allows only expected production pageview URLs and strips query/hash',()=>{
 for(const language of ['en','es','zh']){
  const path='/'+language+'/drills/agents-md-byte-limit/'
  const url=production+path
  const hook=beforeSend({canonical:url})
  assert.equal(hook(view(url+'?token=SYNTHETIC&search=PRIVATE#hash')).url,url)
  assert.equal(hook(view(url)).url,url)
  assert.equal(hook(view(production+'/unknown/')),null)
  assert.equal(hook(view('https://example.invalid'+path)),null)
  assert.equal(hook(view('not a URL')),null)
  assert.equal(hook(view('https://user:PRIVATE@agentdrills.vercel.app'+path)),null)
  for(const type of ['event','identify','group'])assert.equal(hook({type,url}),null)
 }
})
test('Analytics suppresses preview, local, explicit test marker, malformed or missing canonical',()=>{
 const url=production+'/en/'
 for(const origin of ['http://localhost:3000','https://preview.vercel.app']){
  assert.equal(beforeSend({origin,canonical:origin+'/en/'})(view(origin+'/en/')),null)
 }
 for(const canonical of [null,'not a URL','https://example.invalid/en/'])
  assert.equal(beforeSend({canonical})(view(url)),null)
 assert.equal(beforeSend()(view(url+'?__analytics_test=1')),null)
 assert.equal(beforeSend()(view(url+'?__analytics_test=0&__analytics_test=1')),null)
 assert.equal(beforeSend()(null),null)
 assert.equal(beforeSend({href:url+'?__analytics_test=1'})(view(url)),null)
 assert.equal(beforeSend({href:production+'/other/'})(view(url)),null)
})
test('Analytics preserves origin-only attribution, never sends a full external referrer or referrer query/hash',()=>{
 const url=production+'/en/'
 for(const referrer of ['','https://github.com/','https://www.google.es/','https://chatgpt.com/','https://www.perplexity.ai/',production+'/es/'])
  assert.equal(beforeSend({referrer})(view(url)).url,url)
 for(const referrer of ['https://external.example/private/path','https://external.example/?token=PRIVATE','https://external.example/#PRIVATE',production+'/es/?token=PRIVATE','invalid referrer','javascript:PRIVATE','https://user:PRIVATE@external.example/','https://external.example/','https://private.github.com/','https://github.com.evil.example/','https://github.com:444/','https://github.com/private/path','https://github.com/?token=PRIVATE','http://github.com/'])
  assert.equal(beforeSend({referrer})(view(url)),null)
})
test('Analytics honors GPC, DNT and local opt-out; storage errors fail closed',()=>{
 const url=production+'/en/'
 for(const options of [{navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:'1'}},{windowDnt:'1'},{optOut:''},{optOut:'1'},{storageError:true},{attribution:'{"userId":"CANARY"}'},{flags:true}])
  assert.equal(beforeSend(options)(view(url)),null)
 assert.equal(beforeSend({navigator:{globalPrivacyControl:false,doNotTrack:'0'}})(view(url)).url,url)
})
test('Every generated HTML loads only its privacy guard, never an independent Insights tag under existing CSP',()=>{
 const files=readdirSync('dist',{recursive:true}).filter(path=>String(path).endsWith('.html')&&path!=='index.html')
 const redirect=readFileSync('dist/index.html','utf8')
 assert(!redirect.includes('/analytics.js')&&!redirect.includes('/_vercel/insights/script.js'))
 assert(files.length>75)
 assert.equal(readFileSync('dist/analytics.js','utf8'),config())
 for(const file of files){
  const html=readFileSync(join('dist',String(file)),'utf8')
  const guard='<script defer src="/analytics.js"></script>'
  const insights='<script defer src="/_vercel/insights/script.js"></script>'
  assert.equal(html.split(guard).length,2,file)
  assert.equal(html.split(insights).length,1,file)
  assert(!html.includes('/_vercel/insights/script.js'),file)
 }
 const headers=JSON.parse(readFileSync('vercel.json','utf8')).headers[0].headers
 assert(headers.some(x=>x.key==='Referrer-Policy'&&x.value==='no-referrer'))
 const csp=headers.find(x=>x.key==='Content-Security-Policy').value
 assert(csp.includes("default-src 'self'")&&!csp.includes("'unsafe-inline'"))
})

test('Guard installs the exact beforeSend hook before requesting provider; duplicate initialization is inert',()=>{
 const url=production+'/en/'
 const r=bootstrap({href:url+'?token=SYNTHETIC#PRIVATE'})
 assert.ifError(r.error)
 assert.equal(r.loads.length,1)
 assert.equal(r.loads[0].src,'/_vercel/insights/script.js')
 assert.equal(r.loads[0].queued,1)
 assert.equal(r.loads[0].handler(view(url+'?token=SYNTHETIC#PRIVATE')).url,url)
 vm.runInNewContext(config(),r.context)
 assert.equal(r.loads.length,1)
})
test('Guard does not load Insights for blocked, invalid or preexisting bootstrap states',()=>{
 for(const opts of [{origin:'http://localhost:3000',canonical:'http://localhost:3000/en/'},{navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:'1'}},{optOut:''},{attribution:'CANARY'},{flags:true},{storageError:true},{canonical:null},{referrer:'https://private.github.com/'},{href:production+'/en/?__analytics_test=1'},{existing:true},{blockQueue:true},{source:'throw Error("synthetic init error")'}]){
  assert.equal(bootstrap(opts).loads.length,0,JSON.stringify(opts))
 }
})
test('Missing or throwing guard cannot cause independent Insights load while Checkup scripts remain',()=>{
 const html=readFileSync('dist/en/checkup/index.html','utf8')
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(x=>x[1])
 assert(scripts.includes('/app.js'))
 assert(scripts.some(x=>x.endsWith('/checkup-ui.js')))
 for(const source of ['', 'throw Error("synthetic init error")']){
  const loads=[]
  // Treat same-origin HTML script requests as independent, including a missing guard.
  for(const src of scripts){
   if(src==='/_vercel/insights/script.js')loads.push(src)
   if(src==='/analytics.js'&&source)loads.push(...bootstrap({source}).loads.map(x=>x.src))
  }
  assert.equal(loads.length,0)
 }
})
