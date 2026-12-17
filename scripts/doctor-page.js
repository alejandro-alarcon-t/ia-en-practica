import {words} from '../public/doctor-copy.js'
export function doctorPage(lang){
 const w=words[lang],f=w.feedback
 return `<section class="doctor">
 <small><i></i> Agent Drills / ${f[0]}</small>
 <h1>AGENTS.md Doctor</h1><p class="lead">${w.intro}</p>
 <div class="workspace">
 <div class="editor">
 <div class="tools"><label for="instructions">AGENTS.md</label><button id="sample">${w.sample}</button><button id="wipe">${w.clear}</button></div>
 <textarea id="instructions" spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="off" aria-describedby="local" placeholder="${w.placeholder}"></textarea>
 <div class="tools"><button id="analyze">${w.run} →</button><small id="bytes">0 / 64 KiB</small></div>
 <p id="local">${w.privacy}</p><p id="problem" role="alert"></p>
 </div>
 <section class="inspection" aria-labelledby="outcome"><div class="tools"><h2 id="outcome" tabindex="-1">${w.initial}</h2><strong id="score"></strong></div>
 <div id="findings"><p>${w.prompt}</p>${Object.values(w.rules).slice(0,4).map(([name],i)=>'<div class="rule"><small>0'+(i+1)+'</small> '+name+'</div>').join('')}</div>
 <button hidden id="export">${w.report} ↓</button></section>
 </div>
 <section id="outcome-poll" hidden aria-labelledby="outcome-title">
 <h2 id="outcome-title">${f[1]}</h2><p>${f[5]}</p>
 <div class="tools">${['better','same','worse'].map((value,i)=>'<button data-outcome="'+value+'">'+f[i+2]+'</button>').join('')}</div>
 <p role="status" id="response"></p></section>
 <div class="doctor-notes"><div><h2>${w.method}</h2><p>${w.limit}</p>
 <a href="https://github.com/alejandro-alarcon-t/ia-en-practica/tree/main/eval">${f[8]} →</a><br><a href="/${lang}/v1/doctor.json">JSON →</a> · <a href="https://github.com/alejandro-alarcon-t/ia-en-practica#agentsmd-doctor">${w.cli} →</a></div>
 <div><h2>${w.next}</h2><p>${w.repeat}</p><a href="/${lang}/subscribe/?utm_source=doctor&utm_medium=tool">${w.weekly} →</a></div></div>
 </section><script type="module" src="/doctor-ui.js"></script>`
}
