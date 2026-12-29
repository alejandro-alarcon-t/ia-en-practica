import {verifyReport} from '../eval/guard.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluate} from '../eval/doctor.js'
import {publish} from '../eval/langfuse.js'
import {readFileSync} from 'node:fs'
test('Synthetic cases · catch any new failure across languages and rules',()=>{
 const report=evaluate()
 assert.equal(report.overall.n,84)
 for(const score of Object.values(report.byLanguage))assert.equal(score.n,28)
 const reference=JSON.parse(readFileSync('eval/reference.json','utf8'))
 assert.deepEqual(report.failures.filter(id=>!reference.failures.includes(id)),[])
 assert.equal(evaluate(()=>({coverage:[],warnings:[]})).overall.fn,42)
})
test('Langfuse export · only synthetic scores, locked region and explicit request',async()=>{
 const sent=[]
 const env={GITHUB_SHA:'a'.repeat(40),LANGFUSE_PUBLIC_KEY:'sample',LANGFUSE_SECRET_KEY:'dummy',LANGFUSE_BASE_URL:'https://cloud.langfuse.com'}
 const send=async(url,init)=>{sent.push({url,body:JSON.parse(init.body)});return Response.json({})}
 const report={...evaluate(),source:'PRIVATE'}
 await assert.rejects(publish(report,Date.now(),{...env,LANGFUSE_BASE_URL:'https://example.org'},send))
 await publish(report,Date.now(),env,send)
 assert.equal(sent.length,2)
 const span=sent[0].body.resourceSpans[0].scopeSpans[0].spans[0]
 assert.equal(span.traceId.length,32)
 assert(sent[1].body.every(s=>s.traceId===span.traceId))
 assert.equal(sent[1].body.find(s=>s.name==='fn').value,report.overall.fn)
 assert(!JSON.stringify(sent).includes('PRIVATE'))
})
test('Additional phrases · compare against recorded 1.1 outcomes separately',()=>{
 const report=evaluate(undefined,true)
 const reference=JSON.parse(readFileSync('eval/transfer-reference.json','utf8'))
 assert.equal(report.overall.n,42)
 assert.deepEqual(report.failures.filter(id=>!reference.failures.includes(id)),[])
})

test('Doctor guard rejects an empty run, missing groups and regressions hidden by a tie',()=>{
 for(const extra of [false,true]){
  const reference=JSON.parse(readFileSync(extra?'eval/transfer-reference.json':'eval/reference.json','utf8'))
  const current=evaluate(undefined,extra)
  verifyReport(current,reference)
  assert.throws(()=>verifyReport({...current,overall:{n:0}},reference),/sample count/)
  assert.throws(()=>verifyReport({...current,byLanguage:{}},reference),/byLanguage/)
  assert.throws(()=>verifyReport({...current,byRule:{}},reference),/byRule/)
  assert.throws(()=>verifyReport({...current,failures:[]},reference),/failure list/)
  assert.throws(()=>verifyReport({...current,failures:current.failures.map(()=>current.failures[0])},reference),/failure list/)
  assert.throws(()=>verifyReport({...current,overall:{...current.overall,tp:0}},reference),/sample count/)
  assert.throws(()=>verifyReport({...current,overall:{...current.overall,tp:0,tn:current.overall.tn+current.overall.tp}},reference),/Inconsistent counts/)
  assert.throws(()=>verifyReport({...current,failures:['new-es',...current.failures.slice(1)]},reference),/new-es/)
 }
})
