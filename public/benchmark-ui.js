import {copy,parseRun,compare,controls,challenge} from './benchmark.js'
const language=document.body.dataset.lang,t=copy[language]
const el=id=>document.getElementById(id)
const form=el('bench-form'),report=el('bench-report'),error=el('bench-error')
let last,example=false
function reset(){
 last=null
 example=false
 report.hidden=true
 el('grades').replaceChildren()
 error.textContent=''
}
function grade(){
 const answers={}
 for(const arm of ['A','B']){
  const input=el('run-'+arm)
  try{answers[arm]=parseRun(input.value)}
  catch{error.textContent=arm+' · '+t.invalid;input.focus();return}
 }
 error.textContent=''
 last={...compare(language,answers.A,answers.B),origin:example?'controls':'submitted',challenge:challenge(language)}
 const {before,after,total,fixed,regressed,decisions}=last
 el('score-title').textContent=example?t.demoNote:t.result
 const values=[before.correct+'/'+total+' → '+after.correct+'/'+total,before.falseApprovals+' → '+after.falseApprovals,fixed.length,regressed.length]
 values.forEach((value,i)=>el('metric-'+i).textContent=value)
 el('grades').replaceChildren()
 for(const d of decisions){
  const row=el('grades').insertRow()
  for(const field of ['id','A','B','expected']){
   const cell=row.insertCell()
   cell.textContent=d[field]
   if(field==='expected')cell.append(' · '+d.reason)
   if(['A','B'].includes(field)&&d[field]!==d.expected){
    cell.className='miss'
    cell.append(' ×')
   }
  }
 }
 report.hidden=false
 el('score-title').focus()
}
form.onsubmit=e=>{e.preventDefault();grade()}
form.oninput=reset
form.onreset=reset
form.querySelector('[type=submit]').disabled=false
const demo=el('demo')
function updateDemo(){
 demo.disabled=['A','B'].some(k=>el('run-'+k).value.trim())
}
form.addEventListener('input',updateDemo)
form.addEventListener('reset',()=>{demo.disabled=false})
demo.onclick=()=>{
 const sample=controls()
 for(const arm of ['A','B'])el('run-'+arm).value=JSON.stringify(sample[arm])
 example=true
 updateDemo()
 grade()
}
for(const button of document.querySelectorAll('[data-bench-copy]')){
 button.onclick=async()=>{
  const text=el('prompt-'+button.dataset.benchCopy)
  const label=button.textContent
  try{
   await navigator.clipboard.writeText(text.textContent)
   button.textContent=document.body.dataset.copyOk
  }catch{
   text.parentElement.open=true
   const range=document.createRange()
   range.selectNodeContents(text)
   getSelection().removeAllRanges()
   getSelection().addRange(range)
   button.textContent=document.body.dataset.copyError
  }
  setTimeout(()=>button.textContent=label,1800)
 }
}
el('report-file').onclick=()=>{
 if(!last)return
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}))
 link.download=last.suite+'-'+last.origin+'-'+language+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
