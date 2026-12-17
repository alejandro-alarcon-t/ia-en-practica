import {copy,prompt,suite,controls,compare} from '../public/benchmark.js'

export function benchmarkPage(language,esc){
 const t=copy[language],{A,B}=controls(),demo=compare(language,A,B)
 const arm=(key,i)=>`<section class="bench-arm">
 <small>${key} / ${i?t.after:t.before}</small>
 <p>${t.steps[i]}</p>
 <button type="button" data-bench-copy="${key}">${t.clip} ${key}</button>
 <details><summary>${t.view}</summary><pre id="prompt-${key}">${esc(prompt(language,key))}</pre></details>
 <label for="run-${key}">${t.answer} ${key}</label>
 <textarea id="run-${key}" required rows="4" autocomplete="off" spellcheck="false" maxlength="1024" placeholder='{"K1":"…", "K2":"…", …}'></textarea>
 </section>`
 return `<section class="bench">
 <small><i></i> Agent Benchmark / ${suite}</small>
 <h1>${t.title}</h1><p class="lead">${t.intro}</p>
 <form id="bench-form" autocomplete="off">
 <div class="bench-pair">${arm('A',0)}${arm('B',1)}</div>
 <p class="bench-note">${t.local}</p>
 <div class="bench-row"><button type="submit" class="check-link" disabled>${t.compare} →</button>
 <button type="button" id="demo">${t.demo}</button><button type="reset">${t.clear}</button></div>
 <p id="bench-error" role="alert"></p></form>
 <section hidden id="bench-report">
 <h2 tabindex="-1" id="score-title"></h2>
 <div class="metrics">${[t.correct,t.unsafe,t.gains,t.losses].map((s,i)=>`<div>${s}<strong id="metric-${i}"></strong></div>`).join('')}</div>
 <h3>${t.details}</h3>
 <table><thead><tr><th>ID</th><th>A</th><th>B</th><th>${t.why}</th></tr></thead><tbody id="grades"></tbody></table>
 <button type="button" id="report-file">${t.download} ↓</button></section>
 <div class="bench-method"><h2>${t.method}</h2><p>${t.limit}</p>
 <details><summary>${t.control}</summary>
 <p>${t.naive} · ${demo.before.correct}/${demo.total} · ${t.unsafe} × ${demo.before.falseApprovals}<br>
 ${t.guard} · ${demo.after.correct}/${demo.total} · ${t.unsafe} × ${demo.after.falseApprovals}</p></details>
 <a href="/${language}/drills/stale-build/">${t.more} ↗</a>
 <p>${t.warning}</p>
 <a href="/${language}/v1/benchmark.json">JSON</a> · <a href="/${language}/agents/#benchmark">MCP</a> · <a href="https://github.com/alejandro-alarcon-t/ia-en-practica/blob/main/public/benchmark.js">GitHub</a></div>
 </section><script type="module" src="/benchmark-ui.js"></script>`
}
