import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {inspect,ruleIds} from '../public/doctor.js'
import {words} from '../public/doctor-copy.js'

for(const [lang,w] of Object.entries(words)){
 test('Doctor · '+lang,()=>{
  const report=inspect(w.example)
  assert.equal(report.found,3)
  assert.equal(report.coverage.find(x=>!x.line).id,'proof')
  assert.deepEqual(report.warnings.map(x=>[x.id,x.lines]),[['conflict',[2,3]]])
  assert.equal(inspect(w.example+'\n'+w.rules.proof[1]).found,4)
  const data=JSON.parse(readFileSync('dist/'+lang+'/v1/doctor.json'))
  assert.deepEqual(data.rules.map(r=>r.id),ruleIds)
  assert(readFileSync('dist/sitemap.xml','utf8').includes(data.url))
  assert(readFileSync('dist/'+lang+'/index.html','utf8').includes('/'+lang+'/agents-md-doctor/'))
  assert(readFileSync('dist/'+lang+'/llms.txt','utf8').includes('/'+lang+'/v1/doctor.json'))
 })
}
test('Doctor · line offsets, limits and redaction',()=>{
 const source='<!--\r\nnpm test\r\n-->\r\n- pnpm test\r\n- pnpm test\r\n- npm run lint\r\nSENSITIVE_TOKEN_123'
 const report=inspect(source)
 assert.deepEqual(report.warnings.map(x=>x.lines),[[4,6],[4,5]])
 assert.equal(report.coverage[1].line,4)
 assert(!JSON.stringify(report).includes('SENSITIVE_TOKEN'))
 assert.throws(()=>inspect('  '))
 assert.throws(()=>inspect('<!--npm test-->'))
 assert.throws(()=>inspect('字'.repeat(22000)))
 assert.equal(inspect('do something').found,0)
})
test('Doctor · read-only command line and strict mode',()=>{
 const cli=(...args)=>spawnSync(process.execPath,['scripts/doctor.js',...args],{encoding:'utf8'})
 const run=cli('--strict','--json')
 assert.equal(run.status,0)
 assert.deepEqual(JSON.parse(run.stdout),inspect(readFileSync('AGENTS.md','utf8')))
 assert.equal(cli('package.json','--strict').status,1)
 assert.equal(cli('missing.md').status,2)
 assert.equal(cli('--lang=other').status,2)
 assert.equal(cli('content').status,2)
})
