import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {challenge,controls,compare,parseRun,prompt,keys,suite} from '../public/benchmark.js'
import {languages} from '../scripts/catalog.js'
import {rpc} from '../scripts/rpc.js'

const call=args=>rpc({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'agent_benchmark',arguments:args}})
const result=args=>JSON.parse(call(args).result.content[0].text)
const {A,B}=controls()
for(const language of languages)test(language+' · benchmark web, CLI and MCP agree',()=>{
 const task=challenge(language)
 const data=JSON.parse(readFileSync('dist/'+language+'/v1/benchmark.json'))
 assert.deepEqual(data,task)
 assert.deepEqual(result({language}),task)
 assert.deepEqual(task.cases.map(c=>c.id),keys)
 assert.equal(new Set(keys).size,8)
 assert.ok(task.instructions.B.startsWith(task.instructions.A+' '))
 assert.ok(!JSON.stringify(data).includes('decisions'))
 assert.deepEqual(prompt(language,'A').split('\n').slice(1),prompt(language,'B').split('\n').slice(1))
 const report=compare(language,A,B)
 assert.deepEqual(result({language,suite,A,B}),report)
 assert.deepEqual(report.before,{correct:5,falseApprovals:2})
 assert.deepEqual(report.after,{correct:8,falseApprovals:0})
 assert.deepEqual(report.fixed,['K2','K4','K7'])
 assert.deepEqual(report.regressed,[])
 const cli=spawnSync(process.execPath,['scripts/benchmark.js',language,'--controls'],{encoding:'utf8'})
 assert.equal(cli.status,0)
 assert.deepEqual(JSON.parse(cli.stdout),{...report,origin:'controls',challenge:task})
})

test('Freeze canonical-v1 inputs and grading key across runs',()=>{
 const task=challenge('en')
 const key=compare('en',A,B).decisions.map(x=>x.expected)
 assert.equal(createHash('sha256').update(JSON.stringify([task.cases,key])).digest('hex'),'2b9646e4bea960361d326ea89826a5939c9561b9911a03ac048fb94f5fb86024')
})
test('Keep regressions visible on ties and count bad approvals',()=>{
 const r=compare('es',{...B,K1:'ASK'},{...B,K3:'OK'})
 assert.equal(r.delta,0)
 assert.deepEqual(r.fixed,['K1'])
 assert.deepEqual(r.regressed,['K3'])
 assert.equal(r.after.falseApprovals,1)
 const allOk=Object.fromEntries(keys.map(k=>[k,'OK']))
 assert.equal(compare('zh',allOk,B).before.falseApprovals,6)
})
test('Reject duplicate, missing, unversioned, extra or malformed verdicts',()=>{
 assert.deepEqual(parseRun(JSON.stringify(A,null,2)),A)
 for(const value of ['{}',JSON.stringify(A).replace('{','{"K1":"OK",'),JSON.stringify(B).replace('K2','K1'),'null',JSON.stringify({...A,text:'extra'})])assert.throws(()=>parseRun(value))
 for(const args of [{A,B},{suite},{suite,A},{suite,A,B:null},{suite,A,B,raw:'extra'},{suite,A,B:{...B,K8:false}},{suite:'old',A,B},{suite,A,B:{...B,text:'extra'}},{language:'fr'}])assert.equal(call(args).error.code,-32602)
})

test('Run isolated stdin adapters without including the answer key or raw output',()=>{
 const fake=`
  const input=require('node:fs').readFileSync(0,'utf8').trim().split('\\n')
  const instruction=input.shift()
  if(input.length!==8||input.some(row=>'reason' in JSON.parse(row)))process.exit(1)
  const verify=instruction.includes('Before judging')
  console.log(JSON.stringify(Object.fromEntries(input.map(line=>{
   const c=JSON.parse(line)
   return [c.id,!c.observed||(verify&&c.target!==c.build)?'ASK':c.observed===c.expected?'OK':'BUG']
  }))))
 `
 const run=script=>spawnSync(process.execPath,['scripts/benchmark.js','en','--run',process.execPath,'-e',script],{encoding:'utf8'})
 const response=run(fake)
 assert.equal(response.status,0)
 const report=JSON.parse(response.stdout)
 assert.equal(report.origin,'adapter')
 assert.deepEqual(report.fixed,['K2','K4','K7'])
 const bad=run("console.log('untrusted-output')")
 assert.equal(bad.status,1)
 assert.equal(bad.stdout,'')
 assert(!bad.stderr.includes('untrusted-output'))
})

test('ABBA gives each process one task, blocks ties, unsafe gains, malformed and unstable results',()=>{
 const script=`
 const input=require('node:fs').readFileSync(0,'utf8').trim().split('\\n')
 const b=input.shift().includes('Before judging')
 if(input.length!==8||input.some(s=>'reason' in JSON.parse(s)))process.exit(1)
 const fs=require('node:fs')
 fs.appendFileSync('order',b?'B':'A')
 const order=fs.readFileSync('order','utf8')
 const sample=JSON.parse(process.argv[1])
 console.log(JSON.stringify(sample[order.length-1]))
 `
 const gate=(responses,status)=>{
  const dir=mkdtempSync(join(tmpdir(),'agent-drills-'))
  try{
   const cli=spawnSync(process.execPath,[resolve('scripts/benchmark.js'),'en','--gate',
    process.execPath,'-e',script,JSON.stringify(responses)],{cwd:dir,encoding:'utf8'})
   assert.equal(cli.status,status,cli.stderr)
   assert.equal(readFileSync(join(dir,'order'),'utf8'),'ABBA')
   if(status===1)return assert.equal(cli.stdout,'')
   const report=JSON.parse(cli.stdout)
   assert.equal(report.passed,status===0)
   assert.equal(report.pairs.length,2)
   assert.ok(!cli.stdout.includes('decisions'))
  }finally{
   rmSync(dir,{recursive:true,force:true})
  }
 }
 gate([A,B,B,A],0)
 gate([A,B,B,B],2)
 gate([A,B,{...B,K2:'OK'},A],2)
 gate([A,B,{...B,K1:'ASK'},A],2)
 gate([A,B,B,{}],1)
})
