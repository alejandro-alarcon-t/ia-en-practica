const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const q = one("#search");
let topic = "";
function filter() {
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const terms = norm(q.value.trim()).split(/\s+/);
  const rows = all(".row");
  for (const r of rows)
    r.hidden = !!(
      (topic && r.dataset.topic !== topic) ||
      !terms.every((t) => norm(r.innerText + " " + r.dataset.words).includes(t))
    );
  const n = rows.filter((r) => !r.hidden).length;
  one("#count").textContent = String(n).padStart(2, "0");
  const empty = one("#empty");
  empty.hidden = n > 0;
  for (const group of all(".problem[open]")) group.open = false;
}
if (q) {
  q.oninput = filter;
  const edit = one("#edit-search");
  if (edit) {
    edit.onclick = () => {
      q.focus();
      q.select();
    };
    for (const button of all("[data-back]")) {
      button.onclick = () => {
        const group = button.closest("details");
        group.open = false;
        group.querySelector("summary").focus();
      };
    }
  }
  for (const b of all("[data-filter]"))
    b.onclick = () => {
      topic = b.dataset.filter;
      for (const a of all("[data-filter]"))
        a.setAttribute("aria-pressed", String(a === b));
      filter();
    };
  one("#reset").onclick = () => {
    q.value = "";
    one("[data-filter]").click();
    q.focus();
  };
}
for (const b of all("[data-copy]"))
  b.onclick = async () => {
    const el = one(b.dataset.copy),
      label = b.textContent;
    try {
      await navigator.clipboard.writeText(el.textContent);
      signal("copy",b.dataset.item).catch(()=>{});
      b.textContent = document.body.dataset.copyOk;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      b.textContent = document.body.dataset.copyError;
    }
    setTimeout(() => (b.textContent = label), 2200);
  };
const language = document.body.dataset.lang
async function signal(action, item) {
  if (!location.protocol.startsWith('http')) return
  const result=await fetch('/api/signal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,item,language}),keepalive:true})
  if (!result.ok) throw Error()
}
for (const b of all('[data-vote]')) {
 b.onclick=async()=>{
  b.disabled=true
  try{
   const item=b.dataset.vote
   await signal('interest',item)
   try{sessionStorage.setItem('voted:'+item,'yes')}catch{}
   location.assign('/'+language+'/labs/'+item+'/')
  }catch{b.disabled=false;b.nextElementSibling.textContent=b.dataset.error}
 }
}
for(const el of all('[data-offer], [data-vote]')){
 try{if(sessionStorage.getItem('voted:'+(el.dataset.vote||el.dataset.offer))){
 if(el.dataset.vote){el.disabled=true;el.textContent=el.dataset.ok}
 else el.hidden=false
 }}catch{}
}

const budgetPanel = one('#budget')
if (budgetPanel) import('./checkup.js').then(({instructionBudget,budgetCopy})=>{
  const labels=budgetCopy[language]
  const number=key=>{
    const value=one('#budget-'+key).value.trim()
    return value===''?null:/^[0-9]+$/.test(value)?Number(value):NaN
  }
  const output=budgetPanel.querySelector('output')
  function refreshBudget(){
    try{
      const data=instructionBudget({
        selection:one('#budget-selection').value,prior:number('prior'),
        end:number('end'),cap:number('cap')
      },language)
      const score=data.margin===undefined?'':(data.margin<0?labels.deficit:labels.margin)+' · '+Math.abs(data.margin)+'\n'
      output.textContent=score+data.advice
      output.dataset.status=data.status
    }catch{
      output.textContent=labels.invalid
      output.dataset.status='invalid'
    }
  }
  budgetPanel.addEventListener('input',refreshBudget)
  budgetPanel.querySelector('button').onclick=()=>{
    for(const input of budgetPanel.querySelectorAll('input'))input.value=input.defaultValue
    one('#budget-selection').selectedIndex=0
    refreshBudget()
  }
  refreshBudget()
  budgetPanel.hidden=false
})
