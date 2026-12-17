import {inspect,maxBytes} from './doctor.js'
import {words} from './doctor-copy.js'
const lang=document.body.dataset.lang,w=words[lang]
const byId=id=>document.getElementById(id)
const input=byId('instructions'),list=byId('findings'),heading=byId('outcome')
const initial=list.cloneNode(true)
const poll=byId('outcome-poll')
let report,voted=false,pending=false,sample=false
for(const button of poll.querySelectorAll('button')){
 button.onclick=async()=>{
  if(pending||voted||poll.hidden)return
  pending=true
  const buttons=poll.querySelectorAll('button')
  for(const b of buttons)b.disabled=true
  try{
   const r=await fetch('https://agentdrills-outcomes.aleibz12.workers.dev/doctor/1.1.0',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
    headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),
    body:JSON.stringify({language:lang,outcome:button.dataset.outcome})})
   if(r.status!==204)throw Error()
   voted=true
   byId('response').textContent=w.feedback[6]
  }catch{
   byId('response').textContent=w.feedback[7]
   for(const b of buttons)b.disabled=false
  }finally{pending=false}
 }
}
function reset(){
 byId("sample").disabled=!!input.value.trim()&&input.value!==w.example
 poll.hidden=true
 report=null
 byId('export').hidden=true
 byId('problem').textContent=''
 byId('score').textContent=''
 heading.textContent=w.initial
 list.replaceChildren(...initial.cloneNode(true).childNodes)
 const size=new TextEncoder().encode(input.value).length
 byId('bytes').textContent=(size/1024).toFixed(1)+' / 64 KiB'
 if(size>maxBytes)byId('problem').textContent=w.error
}
function element(parent,tag,content){
 const node=document.createElement(tag)
 node.textContent=content
 parent.append(node)
 return node
}
function row(item){
 const [title,tip]=w.rules[item.id]
 const lines=item.lines||[item.line].filter(Boolean)
 const card=element(list,'div','')
 card.className='rule'+(item.line?' ok':'')
 element(card,'strong',title)
 if(!lines.length)element(card,'small',w.missing)
 for(const line of lines){
  const button=element(card,'button',w.line+' '+line)
  button.title=w.edit
  button.onclick=()=>{
   const all=input.value.split('\n')
   const start=all.slice(0,line-1).reduce((s,l)=>s+l.length+1,0)
   input.focus()
   input.setSelectionRange(start,start+all[line-1].length)
   input.scrollTop=Math.max(0,(line-3)*parseFloat(getComputedStyle(input).lineHeight))
  }
 }
 if(!item.line)element(card,'p',tip)
 element(card,'a',w.guide+' →').href='/'+lang+'/drills/'+item.guide+'/'
}
function analyze(){
 reset()
 try{report=inspect(input.value)}catch{byId('problem').textContent=w.error;input.focus();return}
 heading.textContent=w.found
 byId('score').textContent=report.found+' / 4'
 list.replaceChildren()
 if(report.warnings.length)element(list,'small',w.review)
 report.warnings.forEach(row)
 report.coverage.filter(c=>!c.line).forEach(row)
 report.coverage.filter(c=>c.line).forEach(row)
 poll.hidden=sample||voted||input.value===w.example
 byId('export').hidden=false
 heading.focus({preventScroll:true})
 if(matchMedia('(max-width:760px)').matches)heading.scrollIntoView({block:'start'})
}
input.oninput=()=>{if(!input.value.trim())sample=false;reset()}
byId('sample').onclick=()=>{sample=true;input.value=w.example;analyze()}
byId('wipe').onclick=()=>{sample=false;input.value='';reset();input.focus()}
byId('analyze').onclick=analyze
byId('export').onclick=()=>{
 if(!report)return
 const a=document.createElement('a')
 a.download='agent-drills-report.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
