// Do not let a missing group or a net gain conceal individual regressions.
export function verifyReport(report,reference){
 const fields=['tp','tn','fp','fn']
 const sum=(values)=>values.reduce((a,b)=>a+b,0)
 const valid=s=>s&&fields.every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)
  &&sum(fields.map(k=>s[k]))===s.n
 if(report.dataset!==reference.dataset||!report.overall.n||report.overall.n!==reference.overall.n
    ||!valid(report.overall))throw Error('Unexpected evaluation suite or sample count')
 for(const group of ['byLanguage','byRule']){
  for(const [key,expected] of Object.entries(reference[group])){
   const score=report[group][key]
   if(!valid(score)||!expected.n||score.n!==expected.n)
    throw Error('Incomplete evaluation: '+group+'/'+key)
  }
  for(const k of fields){
   if(sum(Object.values(report[group]).map(s=>s[k]))!==report.overall[k])
    throw Error('Inconsistent counts: '+group+'/'+k)
  }
 }
 if(new Set(report.failures).size!==report.failures.length||
    report.failures.length!==report.overall.fp+report.overall.fn)
  throw Error('Incomplete failure list')
 const added=report.failures.filter(id=>!reference.failures.includes(id))
 if(added.length)throw Error('New evaluation failures: '+added.join(', '))
}
