import {ids,choices,messages} from '../public/checkup.js'
export function checkupPage(language){
 const t=messages[language]
 const controls=(name,values)=>'<div class="options">'+values.map(v=>{
  const label=v===null?'?':typeof v==='number'?v:v?t.yes:t.no
  return `<label><input required type="radio" name="${name}" value="${v}" aria-label="${v===null?t.unknown:label}"><span>${label}</span></label>`
 }).join('')+'</div>'
 const field=(i,name,label,values)=>`<fieldset><legend><small>${i}</small> ${label}</legend>${controls(name,values)}</fieldset>`
 return `<section class="checkup"><div class="checkintro"><small><i></i> Agent Checkup</small><h1>${t.title}</h1>
 <p>${t.intro}</p><p class="privacy">${t.privacy}</p><div class="count"><progress max="5" value="0"></progress> <output>0 / 5</output></div></div>
 <div class="checks"><form id="check-form" autocomplete="off"><p>${t.hint}</p>
 ${ids.map((id,i)=>field('0'+(i+1),id,t.questions[i][0],choices)).join('')}
 <button class="primary" disabled type="submit">${t.done} →</button></form>
 <section id="report" hidden><small id="case-number"></small><h2 tabindex="-1" id="diagnosis"></h2>
 <p id="reason"></p><p class="privacy" id="tie"></p>
 <h3>${t.change}</h3><p id="action"></p><h3>${t.verify}</h3><p id="measure"></p>
 <a id="open-drill">${t.read} ↗</a>
 <aside><button type="button" id="copy-plan">${t.copy}</button><pre id="plan"></pre></aside>
 <form id="follow-up"><h3>${t.follow}</h3>
 ${field('01','count',t.count,[0,1,2,3])}${field('02','errors',t.errors,[false,true])}
 <button type="submit">${t.compare}</button><p id="comparison" role="status"></p></form>
 <div class="check-tools"><button id="save-plan">${t.save}</button><button id="export-plan">${t.download}</button>
 <button id="edit-plan">${t.edit}</button><button id="reset-plan">${t.clear}</button></div></section>
 <p id="check-message" role="status"></p><noscript>JavaScript · <a href="/${language}/setup-audit/">${t.nav}</a></noscript></div>
 </section><script type="module" src="/checkup-ui.js"></script>`
}

export function budgetPanel(t){
 const fields=[['prior',30720],['end',2560],['cap',32768]]
 return `<section class="budget" id="budget" hidden>
 <small>AGENTS.md / UTF-8</small><h2>${t.title}</h2><p>${t.hint}</p>
 <label>${t.selection}<select id="budget-selection">${['yes','unknown','outside','shadowed'].map(v=>`<option value="${v}">${t[v]}</option>`).join('')}</select></label>
 ${fields.map(([id,n])=>`<label>${t[id]}<input id="budget-${id}" type="text" inputmode="numeric" autocomplete="off" maxlength="16" value="${n}"></label>`).join('')}
 <output aria-live="polite"></output><button type="button">${t.reset} ↺</button></section>`
}
