#!/usr/bin/env node
import {readFileSync,openSync,fstatSync,closeSync,constants} from 'node:fs'
import {inspect,maxBytes} from '../public/doctor.js'
import {words} from '../public/doctor-copy.js'

const args=process.argv.slice(2)
const lang=args.find(a=>a.startsWith('--lang='))?.slice(7)??'en'
const paths=args.filter(a=>!a.startsWith('--'))
const file=paths[0]??'AGENTS.md'
const w=Object.hasOwn(words,lang)?words[lang]:null
const usage='node scripts/doctor.js [AGENTS.md] [--lang=en|es|zh] [--json] [--strict]'
if(!w||paths.length>1||args.some(a=>a.startsWith('--')&&!['--json','--strict','--lang='+lang].includes(a))){
 console.error(usage)
 process.exitCode=2
}else{
 try{
  const fd=openSync(file,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK)
  let data
  try{
   const stat=fstatSync(fd)
   if(!stat.isFile()||stat.size>maxBytes)throw Error()
   data=readFileSync(fd,'utf8')
  }finally{closeSync(fd)}
  const report=inspect(data)
  if(args.includes('--json'))console.log(JSON.stringify(report,null,2))
  else{
   console.log('AGENTS.md Doctor · '+w.found+' '+report.found+'/4')
   for(const item of [...report.warnings,...report.coverage]){
    const [label,tip]=w.rules[item.id]
    const lines=item.lines??[item.line].filter(Boolean)
    console.log((item.line?'✓ ':'! ')+label+' · '+(lines.length?w.line+' '+lines.join(', '):w.missing))
    if(!item.line)console.log('  '+tip+'\n  https://agentdrills.vercel.app/'+lang+'/drills/'+item.guide+'/')
   }
   console.log(w.limit)
  }
  if(args.includes('--strict')&&(report.warnings.length||report.found<report.coverage.length))process.exitCode=1
 }catch{
  console.error('AGENTS.md · '+({en:'Check the file path.',es:'Comprueba la ruta del archivo.',zh:'请检查文件路径。'})[lang]+' '+w.error)
  process.exitCode=2
 }
}
