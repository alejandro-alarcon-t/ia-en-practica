import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rpc} from '../scripts/rpc.js'
import {instructionBudget} from '../public/checkup.js'
const read=path=>readFileSync(path,'utf8')
const report=JSON.parse(read('eval/instruction-budget/results.json'))
const sample={selection:'yes',prior:30720,end:2560,cap:32768}
const call=args=>rpc({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'instruction_budget',arguments:args}})
test('Compare budget predictions with the recorded CLI input, including a sibling control',()=>{
 assert.equal(report.cases.length,10)
 for(const row of report.cases){
  const web=row.cwd==='web'
  const start=row.cwd==='.'?'outside':row.override?'shadowed':'yes'
  const input={selection:start,prior:row.root_bytes,end:web?report.web_rule_end_byte:report.api_rule_end_byte,cap:row.configured_cap??report.default_expected_bytes}
  const diagnosis=instructionBudget(input)
  assert.equal(row.matching_renders,3)
  assert.equal(diagnosis.status==='fits',web?row.web_rule:row.full_api_rule,row.case)
  if(row.override)assert.equal(diagnosis.status,'shadowed_file')
  if(row.cwd==='.')assert.equal(diagnosis.status,'off_path')
 }
})
test('Budget includes the last byte, handles missing evidence, and respects selection',()=>{
 assert.equal(instructionBudget(sample).margin,-512)
 assert.equal(instructionBudget({...sample,prior:30208}).margin,0)
 assert.equal(instructionBudget({...sample,prior:30209}).margin,-1)
 assert.equal(instructionBudget({...sample,cap:0}).status,'over')
 for(const field of ['prior','end','cap'])assert.equal(instructionBudget({...sample,[field]:null}).status,'missing')
 assert.equal(instructionBudget({...sample,selection:'unknown'}).status,'missing')
 assert.equal(instructionBudget({...sample,selection:'outside'}).status,'off_path')
 assert.equal(instructionBudget({...sample,selection:'shadowed'}).status,'shadowed_file')
 for(const data of [{},{end:0},{cap:-1},{prior:0.1},{prior:Number.MAX_SAFE_INTEGER},{prior:'100'},{file:'redacted'},{selection:'probably'},{language:'xx'}]){
   assert.equal(call(Object.keys(data).length?{...sample,...data}:data).error.code,-32602)
 }
})
for(const language of ['en','es','zh']) test(language+' · instruction budget via skill, web, JSON and MCP',()=>{
 const data=JSON.parse(call({...sample,language}).result.content[0].text)
 const {href,...actual}=data
 assert.deepEqual(actual,instructionBudget(sample,language))
 const path=new URL(href).pathname
 assert(read('dist'+path+'index.html').includes('id="budget"'))
 assert(read('dist/'+language+'/index.html').includes(path))
 assert(read('dist/'+language+'/drills/agent-instructions/index.html').includes(path))
 assert(read('dist/'+language+'/llms.txt').includes('instruction_budget'))
 assert(read('dist/.well-known/agent-skills/agent-drills/SKILL.md').includes('/'+language+'/v1/agents-md-byte-limit.md'))
 assert(JSON.parse(read('dist/'+language+'/v1/setup.json')).items.some(x=>x.id==='agents-md-byte-limit'))
})
