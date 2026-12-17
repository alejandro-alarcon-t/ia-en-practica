import {transfer} from './transfer.js'
import {cases} from './doctor-cases.js'
import {inspect} from '../public/doctor.js'
const ratio=(a,b)=>b?Number((a/b).toFixed(4)):null
function stats(rows){
 const count=k=>rows.filter(r=>r.result===k).length
 const tp=count('tp'),tn=count('tn'),fp=count('fp'),fn=count('fn')
 return {n:rows.length,tp,tn,fp,fn,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn)}
}
export function evaluate(analyze=inspect,extra=false){
 const dataset=extra?'doctor-transfer-v1':'doctor-synthetic-v1'
 const groups=extra?Object.fromEntries(Object.keys(cases).map(key=>[key,transfer.filter(row=>row[0]===key).map(row=>row.slice(2))])):cases
 const languages=['en','es','zh']
 const rows=[]
 for(const [rule,samples] of Object.entries(groups)){
  for(const [index,sample] of samples.entries()){
   for(const [i,lang] of languages.entries()){
    const output=analyze(sample[i])
    const expected=extra?transfer.filter(row=>row[0]===rule)[index][1]:index<2
    const detected=output.coverage.some(c=>c.id===rule&&c.line!==null)||output.warnings.some(c=>c.id===rule)
    rows.push({id:rule+'-'+(index+1)+'-'+lang,rule,lang,expected,detected,result:(expected===detected?'t':'f')+(detected?'p':'n')})
   }
  }
 }
 const group=key=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(k=>[k,stats(rows.filter(r=>r[key]===k))]))
 return {dataset,engine:'local-rules',model:null,inferenceCostUsd:0,overall:stats(rows),byRule:group('rule'),byLanguage:group('lang'),failures:rows.filter(r=>r.expected!==r.detected).map(r=>r.id)}
}
