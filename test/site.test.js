import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {catalog,validate,search} from '../scripts/catalog.js'
const read=p=>readFileSync('dist/'+p,'utf8')
test('Las fichas rechazan metadatos privados, fuentes inseguras y pasos vacíos',()=>{
 for(const patch of [{id:'../secret'},{private:true},{sources:[]},{sources:[{author:'x',title:'y',url:'javascript:alert()'}]},{steps:[]},{prompt:'<script>'},{minutes:0}]){
 assert.throws(()=>validate({...catalog[0],...patch}))
 }
})
test('El catálogo, RSS, Markdown y HTML contienen las mismas fichas',()=>{
 const api=JSON.parse(read('v1/index.json'))
 assert.equal(api.items.length,catalog.length)
 for(const x of catalog){
 const {href,...item}=api.items.find(a=>a.id===x.id)
 assert.deepEqual(item,x)
 assert.deepEqual(JSON.parse(read('v1/'+x.id+'.json')),x)
 assert(read('llms.txt').includes('/v1/'+x.id+'.md'))
 assert(read('feed.xml').includes('traza:'+x.id+'<'))
 assert(read('v1/'+x.id+'.md').includes(x.success))
 assert(read('sitemap.xml').includes(href))
 assert(read('p/'+x.id+'/index.html').includes('data-copy'))
 }
})
test('No hay enlaces internos rotos',()=>{
 for(const path of ['','novedades/','agentes/',...catalog.map(x=>'p/'+x.id+'/')]){
 for(const [,p] of read(path+'index.html').matchAll(/(?:href|src)="(\/[^"#]*)/g))assert(existsSync('dist'+p+(p.endsWith('/')?'index.html':'')),p)
 }
})
test('Consultas en dos idiomas por problema o autor',()=>{
 for(const [q,id] of [['idempotencia','doble-clic'],['Karpathy','wiki-viva'],['manual testing','demo'],['guardrails','reglas'],['evals','evaluar-respuestas'],['automatizacion','rutinas']]){
 assert(search(q).slice(0,3).some(x=>x.id===id),q)
 }
})
test('MCP por stdio inicializa, descubre, consulta y rechaza ids inexistentes',()=>{
 const call=(name,args)=>({method:'tools/call',params:{name,arguments:args}})
 const input=[{method:'initialize',params:{protocolVersion:'2025-06-18'}},{method:'tools/list'},call('search_experiments',{query:'Karpathy'}),call('get_experiment',{id:'demo'}),call('get_experiment',{id:'./secret'})].map((r,id)=>JSON.stringify({...r,jsonrpc:'2.0',id})).join('\n')+'\n'
 const r=spawnSync(process.execPath,['scripts/mcp.js'],{input,encoding:'utf8'})
 assert.equal(r.status,0)
 const results=r.stdout.trim().split('\n').map(s=>JSON.parse(s).result)
 assert.equal(results[0].protocolVersion,'2025-06-18')
 assert.equal(results[1].tools.length,2)
 assert(JSON.parse(results[2].content[0].text).some(x=>x.id==='wiki-viva'))
 assert.equal(JSON.parse(results[3].content[0].text).id,'demo')
 assert.equal(results[4].isError,true)
})
test('El boletín se genera sin enviar y falla cerrado si faltan secretos',()=>{
 const run=(args)=>spawnSync(process.execPath,['scripts/notify.js','demo',...args],{encoding:'utf8',env:{SITE_URL:'https://example.org'}})
 assert.match(run([]).stdout,/example.org\/p\/demo/)
 assert.notEqual(run(['--send']).status,0)
})
test('Los diagnósticos declaran permisos, límites y criterios de mejora',()=>{
 const setup=JSON.parse(read('v1/setup.json'))
 assert.equal(setup.mode,'read_only')
 assert(setup.items.length>=4)
 for(const x of setup.items)assert(/solo lectura/i.test(x.prompt)&&x.success&&x.limit)
})
test('MCP por HTTP solo atiende peticiones JSON de lectura',async()=>{
 const handler=(await import('../api/mcp.js')).default
 const res={setHeader(){},status(s){this.code=s;return this},json(x){this.data=x},end(){}}
 const req={method:'POST',headers:{'content-type':'application/json'},body:{jsonrpc:'2.0',id:1,method:'tools/list'}}
 await handler(req,res)
 assert.equal(res.code,200);assert(res.data.result.tools.every(x=>x.annotations.readOnlyHint))
 req.headers.origin='https://invalid.example'
 await handler(req,res);assert.equal(res.code,403)
})
