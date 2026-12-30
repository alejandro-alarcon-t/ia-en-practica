import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {challenge,controls,compare,parseRun,prompt,copy} from '../public/benchmark.js'

const [language,...args]=process.argv.slice(2)
function run(arm){
 // The local operator supplies a trusted, stateless executable. Never run model output.
 const child=spawnSync(args[1],args.slice(2),{
  input:prompt(language,arm)+'\n',encoding:'utf8',timeout:120_000,maxBuffer:16384,shell:false
 })
 if(child.error||child.status!==0)throw Error()
 return parseRun(child.stdout)
}
try{
 if(!Object.hasOwn(copy,language))throw Error()
 if(!args.length)console.log(JSON.stringify(challenge(language),null,2))
 else if(args.length===1&&['A','B'].includes(args[0]))console.log(prompt(language,args[0]))
 else if(args[0]==='--gate'&&args[1]){
  // Each process sees one prompt. Score only after collecting both orders.
  const [a1,b1,b2,a2]=['A','B','B','A'].map(run)
  const pairs=[compare(language,a1,b1),compare(language,a2,b2)]
  const passed=pairs.every(r=>r.delta>0&&!r.regressed.length&&!r.after.falseApprovals)
  const {suite}=pairs[0]
  console.log(JSON.stringify({suite,language,order:'ABBA',passed,
   pairs:pairs.map(({before,after,fixed,regressed})=>({before,after,fixed,regressed}))},null,2))
  if(!passed)process.exitCode=2
 }
 else {
  let A,B,origin
  if(args.length===1&&args[0]==='--controls'){
   const sample=controls()
   A=sample.A
   B=sample.B
   origin='controls'
  }else if(args[0]==='--run'&&args[1]){
   A=run('A')
   B=run('B')
   origin='adapter'
  }else if(args.length===2){
   A=parseRun(readFileSync(args[0],'utf8'))
   B=parseRun(readFileSync(args[1],'utf8'))
   origin='submitted'
  }else throw Error()
  console.log(JSON.stringify({...compare(language,A,B),origin,challenge:challenge(language)},null,2))
 }
}catch{
 console.error('node scripts/benchmark.js en|es|zh [A|B|--controls|A.json B.json|--run executable ...args|--gate executable ...args]')
 if(Object.hasOwn(copy,language))console.error(copy[language].invalid)
 process.exitCode=1
}
