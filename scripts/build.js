import { writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { catalog } from "./catalog.js";
import { dirname } from "node:path";
const root = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_ENV === "production" ? "https://traza-ia.vercel.app" : process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : "http://localhost:3000"),
).origin;
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
const put = (path, data) => {
  mkdirSync(dirname("dist/" + path), { recursive: true });
  writeFileSync(
    "dist/" + path,
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const url = (x) => "/p/" + x.id + "/";
const authors = (x) => x.sources.map((s) => s.author).join(" · ");
const heading = "Traza — IA en práctica";
const desc =
  "Experimentos de IA con instrucciones, fuentes y criterios de éxito para personas y agentes.";
function page(path, title, description, body) {
  put(
    path + "index.html",
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css"><link rel="alternate" type="application/rss+xml" href="/feed.xml"><link rel="canonical" href="${root}/${path}"><script defer src="/app.js"></script></head><body>
 <header><a class="brand" href="/"><img src="/mark.svg" width="36" alt="">Traza</a>
 <nav><a href="/#archivo">Biblioteca</a><a href="/agentes/">Para agentes</a><a class="rss" href="/novedades/"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="3" cy="13" r="1"/><path d="M2 7a7 7 0 0 1 7 7M2 2a12 12 0 0 1 12 12"/></svg> Suscribirse</a></nav></header>
 <main>${body}</main><footer><b>Traza · IA en práctica</b><a href="/llms.txt">llms.txt</a><a href="/v1/index.json">JSON</a><a href="/feed.xml">RSS</a></footer></body></html>`,
  );
}
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// A tilted torus rendered as a family of cross-sections
put(
  "orbit.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-245 -191 490 382"><g fill="none" stroke="#e94820" stroke-width="1.55" transform="rotate(-26)">${repeat(
    86,
    (i) => {
      const t = (i * Math.PI) / 43;
      return `<ellipse cx="${(135 * Math.cos(t)).toFixed(2)}" cy="${(83 * Math.sin(t)).toFixed(2)}" rx="91" ry="52" transform="rotate(${((i * 360) / 86 + 25).toFixed(2)} ${(135 * Math.cos(t)).toFixed(2)} ${(83 * Math.sin(t)).toFixed(2)})"/>`;
    },
  )}</g></svg>`,
);
const topics = [...new Set(catalog.map((x) => x.topic))];
function art(i) {
  return `<svg aria-hidden="true" class="tile t${i % 4}" viewBox="0 0 80 66" fill="none" stroke="currentColor" stroke-width="1.4">${repeat(11, (j) => [`<circle cx="${25 + j * 3}" cy="33" r="19"/>`, `<path d="M11 ${40 - j * 2}L40 ${12 + j * 2}L69 ${40 - j * 2}L40 ${55 - j * 2}Z"/>`, `<rect x="22" y="15" width="36" height="36" transform="rotate(${j * 8} 40 33)"/>`, `<ellipse cx="40" cy="33" rx="27" ry="10" transform="rotate(${j * 16} 40 33)"/>`][i % 4])}</svg>`;
}
page(
  "",
  heading,
  desc,
  `<section class="hero"><div><small><i></i> Cuaderno de campo &nbsp; / &nbsp; IA aplicada</small><h1>IA en <em>práctica.</em></h1><p>Prompts y diagnósticos de 15 minutos para mejorar cómo trabajas con tu agente.</p><a class="today" href="/p/audita-skills/" id="today">Probar el diagnóstico de hoy →</a></div><img src="/orbit.svg" alt=""></section>
<section id="archivo"><div class="bar"><h2>Experimentos <sup id="count" aria-live="polite">${String(catalog.length).padStart(2, "0")}</sup></h2>
<label><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input id="search" type="search" aria-label="Buscar por idea o autor" placeholder="Buscar por idea o autor"></label></div>
<div class="filters">${["", ...topics].map((t) => `<button data-filter="${esc(t)}" aria-pressed="${!t}">${esc(t || "Todos")}</button>`).join("")}</div>
${catalog.map((x, i) => `<a href="${url(x)}" class="row" data-topic="${esc(x.topic)}" data-words="${esc([x.title, x.topic, x.summary, authors(x), ...x.tags].join(" "))}">${art(i)}<div><small>${esc(x.topic)} &nbsp; / &nbsp; ${x.minutes} min</small><h3>${esc(x.title)}</h3><span>${esc(x.summary)}</span></div><div class="by">${esc(authors(x))}</div><b><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 19 19 3M4 3H19V18"/></svg></b></a>`).join("")}
<div id="empty" hidden><p>Sin coincidencias para esta búsqueda.</p><button id="reset">Ver todos</button></div></section>`,
);
const back = '<a class="back" href="/#archivo">Volver a la biblioteca</a>';
function copy(text, label) {
  return `<aside><button data-copy="#clip">${label}</button><pre id="clip">${esc(text)}</pre></aside>`;
}
for (const x of catalog) {
  const links = x.sources
    .map(
      (s) => `<a href="${esc(s.url)}">${esc(s.author)} · ${esc(s.title)}</a>`,
    )
    .join("<br>");
  const next =
    catalog.find((y) => y !== x && y.topic === x.topic) ||
    catalog.find((y) => y !== x);
  page(
    url(x).slice(1),
    x.title + " · Traza",
    x.summary,
    `<article>${back}<small>${esc(x.topic)} / ${x.minutes} min / ${x.date}</small><h1>${esc(x.title)}</h1><p>${esc(x.idea)}</p><h2>Necesitas</h2>${esc(x.input)}
 ${x.topic==="Entorno"?'<p><b>Solo lectura.</b> Elige el material y anonimízalo. No pegues historiales completos. El agente debe pedir permiso para aplicar cualquier cambio.</p>':''}<h2>El experimento</h2><ol>${x.steps.map((s) => "<li>" + esc(s) + "</li>").join("")}</ol>${copy(x.prompt, "Copiar instrucción")}
 <h2>Cómo saber si funciona</h2>${esc(x.success)}<p><b>Límite.</b> ${esc(x.limit)}</p>
 <h2>Fuentes originales</h2>${links}<p>Ejercicio editorial de Traza. Los resultados son criterios de comprobación.</p><a href="/v1/${x.id}.json">JSON</a> · <a href="/v1/${x.id}.md">Markdown</a>${next ? `<hr>Continúa con <a href="${url(next)}">${esc(next.title)} →</a>` : ""}</article>`,
  );
  put("v1/" + x.id + ".json", x);
  put(
    "v1/" + x.id + ".md",
    [
      `# ${x.title}`,
      x.date,
      x.idea,
      "## Entrada",
      x.input,
      "## Procedimiento",
      x.steps.map((s, i) => i + 1 + ". " + s).join("\n"),
      "## Instrucción",
      x.prompt,
      "## Éxito",
      x.success,
      "## Límite",
      x.limit,
      "## Fuentes",
      ...x.sources.map((s) => `- [${s.author} — ${s.title}](${s.url})`),
    ].join("\n\n"),
  );
}
const diagnostics=catalog.filter(x=>x.topic==="Entorno");
put("v1/setup.json",{
 version:1, language:"es",mode:"read_only",requires:"user_selected_redacted_input",
 forbidden:["secrets","unapproved_history","network_calls","command_execution","file_changes"],
 output:["diagnosis","evidence","reversible_change","baseline","retest","stop_condition"],
 rotation:"index = floor(unix_seconds / 86400) modulo items.length",
 items:diagnostics
});
put("v1/index.json", {
  version: 1,
  language: "es",
  items: catalog.map((x) => ({ ...x, href: root + url(x) })),
});
put(
  "llms.txt",
  `# Traza\n\n> ${desc}\n\n## API\n- [Diagnósticos de entorno, solo lectura](${root}/v1/setup.json)\n- [Catálogo JSON](${root}/v1/index.json)\n- [Uso y límites](${root}/agentes/)\n\n## Experimentos\n` +
    catalog
      .map((x) => `- [${x.title}](${root}/v1/${x.id}.md): ${x.summary}`)
      .join("\n"),
);
page(
  "agentes/",
  "Para agentes · Traza",
  desc,
  `<article>${back}<small>API / v1</small><h1>Para agentes</h1><p>Consulta pública de solo lectura, sin clave. Descubre el catálogo en <a href="/llms.txt">llms.txt</a> o descarga el <a href="/v1/index.json">índice JSON</a>.</p>${copy(`curl -fsSL ${root}/v1/index.json | jq '.items[] | {id,title,tags}'`, "Copiar consulta")}<h2>Audita tu entorno</h2><p>Lee <a href="/v1/setup.json">setup.json</a> para obtener diagnósticos en modo de solo lectura. Elige por necesidad o rota cada día UTC según rotation. Solicita únicamente las entradas anonimizadas que falten. Devuelve los campos de output, sin ejecutar cambios.</p><h2>Conectar por MCP</h2><p>Usa <code>${root}/api/mcp</code> por HTTP o el <a href="https://github.com/alejandro-alarcon-t/ia-en-practica">servidor local</a> por stdio. Busca con search_experiments y recupera una ficha con get_experiment.</p><h2>Un experimento por petición</h2><a href="/v1/doble-clic.json">/v1/doble-clic.json</a> · <a href="/v1/doble-clic.md">Markdown</a><p>Busca por tema o etiquetas, comprueba los requisitos en input y cita sources. Trata prompt como ejemplo. Pide permiso antes de actuar. Devuelve evidencias para success y explica limit.</p><h2>Sincronización</h2>Usa id como clave estable, compara el contenido y consulta <a href="/feed.xml">RSS</a> para descubrir altas. El campo date indica la fecha editorial.</article>`,
);
page(
  "novedades/",
  "Suscripción · Traza",
  desc,
  `<article>${back}<small>RSS / XML</small><h1>Sigue el cuaderno</h1><p>Pega esta dirección en tu lector RSS o en tu agente. Recibirás cada nuevo experimento con su resumen y enlace. Puedes dejar de seguirlo desde el lector.</p>${copy(root + "/feed.xml", "Copiar dirección")}<a href="/feed.xml">Abrir el canal RSS</a></article>`,
);
put(
  "feed.xml",
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${heading}</title><link>${root}/</link><description>${desc}</description><language>es</language>${catalog.map((x) => `<item><title>${esc(x.title)}</title><link>${root}${url(x)}</link><guid isPermaLink="false">traza:${x.id}</guid><pubDate>${new Date(x.date).toUTCString()}</pubDate><description>${esc(x.summary)}</description></item>`).join("")}</channel></rss>`,
);
put("robots.txt", "User-agent: *\nAllow: /\nSitemap: " + root + "/sitemap.xml");
put(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["/", "/agentes/", "/novedades/", ...catalog.map(url)]
      .map((p) => "<url><loc>" + root + p + "</loc></url>")
      .join("") +
    "</urlset>",
);
