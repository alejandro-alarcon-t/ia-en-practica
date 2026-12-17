import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,languages,records,validate} from '../scripts/catalog.js'
import {choices,ids,diagnose} from '../public/checkup.js'
import {rpc} from '../scripts/rpc.js'

const counts=(...values)=>Object.fromEntries(ids.map((id,i)=>[id,values[i]]))
const call=args=>rpc({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'agent_checkup',arguments:args}})
const read=file=>JSON.parse(readFileSync('dist/'+file))
for(const language of languages){
 test(language+' · questionnaire, diagnostic policy and MCP',()=>{
  const questions=read(language+'/v1/checkup.json').questions
  assert.deepEqual(questions.map(x=>x.id),ids)
  for(const id of ids)assert.ok(catalog(language).some(d=>d.id===id))
  for(let n=0;n<choices.length**ids.length;n++){
   const inputs=ids.map((_,i)=>choices[Math.floor(n/5**i)%5])
   const highest=Math.max(...inputs)
   const result=diagnose(language,counts(...inputs))
   assert.equal(result.priority,highest?ids[inputs.indexOf(highest)]:null)
   assert.equal(result.status,highest?'trial':inputs.includes(null)?'observe':'maintain')
  }
  for(const [count,errors,decision] of [[1,false,'improved'],[1,true,'revert'],[2,false,'same'],[3,false,'revert']]){
   const a={language,counts:counts(0,2,2,null,0),followup:{count,errors}}
   const result=JSON.parse(call(a).result.content[0].text)
   assert.deepEqual(result,diagnose(language,a.counts,a.followup))
   assert.equal(result.followup.decision,decision)
   assert.equal(result.priority,'stale-build')
  }
 })
 test(language+' · complete source map and changelog',()=>{
  const {sources,updates}=read(language+'/v1/sources.json')
  assert.equal(new Set(sources.map(s=>s.url)).size,sources.length)
  for(const d of catalog(language)){
   for(const s of d.sources)assert.ok(sources.find(v=>v.url===s.url.split('#')[0]).drills.some(x=>x.id===d.id))
   for(const u of d.updates??[])assert.ok(updates.some(v=>v.drill.id===d.id&&v.text===u.text&&v.source===u.source))
  }
 })
}
test('reject raw content, malformed samples and unsupported revisions',()=>{
 const c=counts(0,1,null,0,0)
 for(const args of [{counts:c,transcript:'x'},{counts:{}},{counts:{...c,other:0}},{counts:counts(2.5,1,1,1,0)},{counts:c,language:'it'},{counts:c,followup:{count:4,errors:false}},{counts:counts(0,0,0,0,0),followup:{count:1,errors:false}}])assert.equal(call(args).error.code,-32602)
 const item=structuredClone(records.find(x=>x.updates))
 item.updates[0].source='https://example.org'
 assert.throws(()=>validate(item))
})
