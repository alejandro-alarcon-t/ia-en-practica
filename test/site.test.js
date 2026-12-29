import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {records,validate,catalog,search,languages} from '../scripts/catalog.js'
const read=p=>readFileSync('dist/'+p,'utf8')
test('Reject unsafe or incomplete drills',()=>{
 for(const patch of [{id:'../secret'},{private:true},{sources:[]},{sources:[{author:'x',title:'y',url:'javascript:alert()'}]},{locales:{}},{minutes:0}]){
 assert.throws(()=>validate({...records[0],...patch}))
 }
 for(const language of languages){
 const copy=structuredClone(records[0]);delete copy.locales[language].success;assert.throws(()=>validate(copy))
 }
})
for (const l of languages){
const items=catalog(l),p=l+'/'
test('Parity, links, canonical metadata and feeds · '+l,()=>{
 const api=JSON.parse(read(p+'v1/index.json'))
 assert.equal(api.items.length,items.length)
 assert.equal(api.language,l)
 for(const x of items){
 const {href,...item}=api.items.find(a=>a.id===x.id)
 assert.deepEqual(item,x)
 assert.deepEqual(JSON.parse(read(p+'v1/'+x.id+'.json')),x)
 assert(read(p+'llms.txt').includes('/'+p+'v1/'+x.id+'.md'))
 assert(read(p+'feed.xml').includes('agentdrills:'+l+':'+x.id+'<'))
 assert(read(p+'v1/'+x.id+'.md').includes(x.success))
 assert(read('sitemap.xml').includes(href))
 assert(read(p+'drills/'+x.id+'/index.html').includes('data-copy'))
 }
 for(const path of ['','agents-md-doctor/','benchmark/','checkup/','changes/','subscribe/','agents/','labs/','labs/teams/','labs/batch/','labs/sponsor/','privacy/',...items.map(x=>'drills/'+x.id+'/')]){
 const page=read(p+path+'index.html')
 for(const alt of languages)assert(page.includes('/'+alt+'/'+path+'"'))
 for(const [,url] of page.matchAll(/(?:href|src)="(\/[^"#]*)/g))if(!url.startsWith('/_vercel/'))assert(existsSync('dist'+url.split('?')[0]+(url.split('?')[0].endsWith('/')?'index.html':'')),url)
 }
})
test('Read-only setup, search and editorial independence · '+l,()=>{
 const setup=JSON.parse(read(p+'v1/setup.json'))
 assert.equal(setup.mode,'read_only');assert(setup.items.length>=4)
 for(const x of setup.items)assert(/solo lectura|read-only|只读/i.test(x.prompt)&&x.success&&x.limit)
 for(const q of ['habilidades','skills','技能'])assert(search(q,l).some(x=>x.id==='skill-audit'&&x.language===l))
 assert(!JSON.stringify(items).includes('data-vote'))
})
test('MCP stdio · '+l,()=>{
 const call=(name,args)=>({method:'tools/call',params:{name,arguments:{language:l,...args}}})
 const input=[{method:'initialize',params:{protocolVersion:'2025-06-18'}},{method:'tools/list'},call('search_experiments',{query:'Karpathy'}),call('get_experiment',{id:'browser-demo'}),call('get_experiment',{id:'./secret'}),call('get_experiment',{id:'skill-audit',language:'xx'})].map((r,id)=>JSON.stringify({...r,jsonrpc:'2.0',id})).join('\n')+'\n'
 const r=spawnSync(process.execPath,['scripts/mcp.js'],{input,encoding:'utf8'})
 assert.equal(r.status,0)
 const results=r.stdout.trim().split('\n').map(s=>JSON.parse(s))
 assert.equal(results[0].result.protocolVersion,'2025-06-18')
 assert.deepEqual(results[1].result.tools.map(t=>t.name),['search_experiments','get_experiment','agent_checkup','agent_benchmark','instruction_budget'])
 assert(JSON.parse(results[2].result.content[0].text).some(x=>x.id==='living-wiki'))
 assert.equal(JSON.parse(results[3].result.content[0].text).language,l)
 assert.equal(results[4].result.isError,true)
 assert.equal(results[5].error.code,-32602)
})
test('Broadcast preview includes unsubscribe, no send · '+l,()=>{
 const run=(mode)=>spawnSync(process.execPath,['scripts/notify.js','skill-audit',l,mode],{encoding:'utf8',env:{}})
 const preview=JSON.parse(run('preview').stdout)
 assert(preview.html.includes('{{{RESEND_UNSUBSCRIBE_URL}}}')&&preview.html.includes('/'+l+'/drills/skill-audit/'))
 assert.equal(preview.subject,'Agent Drills · '+items.find(x=>x.id==='skill-audit').title)
 assert.notEqual(run('draft').status,0);assert.notEqual(run('send').status,0)
})
}
test('HTTP tool accepts only valid origins and read-only calls',async()=>{
 const handler=(await import('../api/mcp.js')).default
 const res={setHeader(){},status(s){this.code=s;return this},json(x){this.data=x},end(){}}
 const req={method:'POST',headers:{'content-type':'application/json'},body:{jsonrpc:'2.0',id:1,method:'tools/list'}}
 await handler(req,res)
 assert.equal(res.code,200);assert(res.data.result.tools.every(x=>x.annotations.readOnlyHint))
 req.headers.origin='https://invalid.example'
 await handler(req,res);assert.equal(res.code,403)
})
test('Analytics rejects free text, unknown actions and wrong origins',async()=>{
 const handler=(await import('../api/signal.js')).default
 const res={setHeader(){},status(s){this.code=s;return this},end(){}}
 const req={method:'POST',headers:{host:'example.org',origin:'https://example.org'},body:{language:'zh',action:'interest',item:'batch'}}
 for(const [item,status] of [['batch',204],['name@domain.com',400]]){
 req.body.item=item;handler(req,res);assert.equal(res.code,status)}
 req.headers.origin='https://other.example';handler(req,res);assert.equal(res.code,403)
})
