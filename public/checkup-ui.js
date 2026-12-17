import {ids,diagnose,messages} from './checkup.js'
const el=id=>document.getElementById(id)
const lang=document.body.dataset.lang,t=messages[lang]
const form=el('check-form'), follow=el('follow-up'), report=el('report')
const key='agent-drills:checkup:1'
let current
function progress(){
 const n=new FormData(form)
 const count=ids.filter(id=>n.has(id)).length
 document.querySelector('.count progress').value=count
 document.querySelector('.count output').textContent=count+' / '+ids.length
}
form.querySelector("button").disabled=false
form.onchange=progress
function show(data,focus=true){
 current=data
 form.hidden=true
 report.hidden=false
 el('case-number').textContent='Agent Checkup / '+(data.priority||'—')
 el('diagnosis').textContent=data.title
 el('reason').textContent=data.reason
 el('tie').textContent=data.priority?t.rule:''
 el('action').textContent=data.action
 el('measure').textContent=data.priority?data.measure:''
 el('measure').previousElementSibling.hidden=!data.priority
 el('open-drill').hidden=!data.priority
 if(data.priority)el('open-drill').href=new URL(data.href).pathname
 el('plan').textContent=data.prompt
 follow.hidden=!data.priority
 follow.reset()
 el('comparison').textContent=''
 if(data.followup){
  follow.elements.count.value=String(data.followup.count)
  follow.elements.errors.value=String(data.followup.errors)
  comparison()
 }
 progress()
 if(focus)el('diagnosis').focus()
}
function comparison(){
 const f=current.followup
 el('comparison').textContent=current.counts[current.priority]+'/3 → '+f.count+'/3 · '+f.interpretation
}
form.onsubmit=e=>{
 e.preventDefault()
 const values=new FormData(form)
 show(diagnose(lang,Object.fromEntries(ids.map(id=>[id,JSON.parse(values.get(id))]))))
}
follow.onsubmit=e=>{
 e.preventDefault()
 current=diagnose(lang,current.counts,{count:Number(follow.elements.count.value),errors:follow.elements.errors.value==='true'})
 comparison()
 el('check-message').textContent=''
}
follow.onchange=()=>{
 current=diagnose(lang,current.counts)
 el('comparison').textContent=''
 el('check-message').textContent=''
}
el('edit-plan').onclick=()=>{
 form.hidden=false
 report.hidden=true
 el('check-message').textContent=''
 form.querySelector('input:checked')?.focus()
}
el('reset-plan').onclick=()=>{
 try{localStorage.removeItem(key)}catch{el('check-message').textContent=t.blocked}
 form.reset()
 current=null
 report.hidden=true
 form.hidden=false
 follow.reset()
 el('plan').textContent=''
 progress()
 form.querySelector('input').focus()
 if(el('check-message').textContent!==t.blocked)el('check-message').textContent=''
}
el('save-plan').onclick=()=>{
 try{
  localStorage.setItem(key,JSON.stringify({counts:current.counts,followup:current.followup && {count:current.followup.count,errors:current.followup.errors}}))
  el('check-message').textContent=t.saved
 }catch{el('check-message').textContent=t.blocked}
}
el('export-plan').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}))
 link.download='agent-checkup-'+lang+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
el('copy-plan').onclick=async()=>{
 try{await navigator.clipboard.writeText(current.prompt);el('copy-plan').textContent=t.copied}
 catch{const r=document.createRange();r.selectNodeContents(el('plan'));getSelection().removeAllRanges();getSelection().addRange(r);el('copy-plan').textContent=document.body.dataset.copyError}
 setTimeout(()=>el('copy-plan').textContent=t.copy,2000)
}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved){
  const result=diagnose(lang,saved.counts,saved.followup)
  for(const id of ids)form.elements.namedItem(id).value=String(result.counts[id])
  show(result,false)
 }
}catch{el('check-message').textContent=t.blocked}
