import {evaluate} from './doctor.js'
import {writeFileSync,mkdirSync,appendFileSync} from 'node:fs'
import {publish} from './langfuse.js'
const start=Date.now()
for(const extra of [false,true]){
const report=evaluate(undefined,extra)
mkdirSync('reports',{recursive:true})
writeFileSync('reports/'+report.dataset+'.json',JSON.stringify(report,null,2)+'\n')
const table=['## AGENTS.md Doctor · '+report.dataset,'Group | n | Precision | Recall | F1 | FP | FN','---|---:|---:|---:|---:|---:|---:',
 ...Object.entries({all:report.overall,...report.byRule,...report.byLanguage}).map(([name,s])=>[name,s.n,s.precision,s.recall,s.f1,s.fp,s.fn].join(' | ')),
 '',report.failures.join(', '),''].join('\n')
console.log(table)
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,table)
if(process.argv.includes('--langfuse'))await publish(report,start,process.env)
}
