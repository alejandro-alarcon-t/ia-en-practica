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
  one("#empty").hidden = !!n;
}
if (q) {
  q.oninput = filter;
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
      b.textContent = "Copiado";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      b.textContent = "Copia la selección";
    }
    setTimeout(() => (b.textContent = label), 2200);
  };
if (one('#today')) {
 const picks=all('.row[data-topic="Entorno"]')
 if(picks.length){
 const featured=picks[Math.floor(Date.now()/86400000)%picks.length]
 const today=one('#today')
 today.href=featured.getAttribute('href')
 today.textContent='Hoy · '+featured.querySelector('h3').textContent
 }
}
