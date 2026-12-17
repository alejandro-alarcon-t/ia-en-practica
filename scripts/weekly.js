const words={
 es:{
  intro:'Un problema de programación con IA, un prompt y una forma de comprobar el resultado. Una edición por semana cuando haya una guía nueva.',
  cta:'Recibir por correo con Feedrabbit',
  privacy:'El correo es opcional. Feedrabbit abre su página de alta en inglés con el canal en español ya seleccionado. Necesitas una cuenta allí y puedes cancelar desde ese servicio. Agent Drills no recibe tu dirección.',
  rss:'Abrir el RSS del boletín',latest:'Última edición',read:'Ver la guía y las fuentes',terms:'Ver plan gratuito y límites'
 },
 en:{
  intro:'One AI coding problem, a prompt and a way to verify the result. One issue per week when a new guide is available.',
  cta:'Get email via Feedrabbit',
  privacy:'Email is optional. Feedrabbit opens its signup page with the English feed selected. You need a Feedrabbit account and can unsubscribe there. Agent Drills does not receive your address.',
  rss:'Open the newsletter RSS feed',latest:'Latest issue',read:'Read the guide and sources',terms:'Free plan and limits'
 },
 zh:{
  intro:'每期聚焦一个 AI 编程问题，提供一条提示词和一种验证方法。有新指南时每周一期。',
  cta:'通过 Feedrabbit 接收邮件',
  privacy:'邮件订阅可选。Feedrabbit 的英文注册页面已选好中文订阅源。需要注册 Feedrabbit 账号，可在该服务中退订。Agent Drills 不会收到你的邮箱地址。',
  rss:'打开周刊 RSS',latest:'最新一期',read:'阅读指南与来源',terms:'免费方案和限制'
 }
}
export function weeklyPage({lang,items,root,home,esc,back}){
 const t=words[lang],editions=items.filter(x=>x.weekly),issue=editions[0]
 const url=root+home+'weekly.xml'
 const service='https://feedrabbit.com/subscriptions/new?url='+encodeURIComponent(url)
 const story=({weekly:w})=>'<p>'+esc(w.opening)+'</p><p>'+esc(w.try)+'</p><blockquote>'+esc(w.prompt)+'</blockquote><p>'+esc(w.check)+'</p>'
 const path=x=>home+'drills/'+x.id+'/'
 const feedItem=x=>{
  const link=root+path(x)+'?utm_source=agentdrills&utm_medium=weekly&utm_campaign=weekly_'+x.date
  const body=story(x)+'<p><a href="'+esc(link)+'">'+t.read+'</a></p>'
  return '<item><title>'+esc(x.weekly.subject)+'</title><link>'+esc(link)+'</link><guid isPermaLink="false">agentdrills:weekly:'+lang+':'+x.id+'</guid><pubDate>'+new Date(x.date).toUTCString()+'</pubDate><description>'+esc(body)+'</description></item>'
 }
 const xml=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Agent Drills Weekly · ${lang==='zh'?'中文':lang.toUpperCase()}</title><link>${root+home}subscribe/</link><description>${t.intro}</description><language>${lang==='zh'?'zh-Hans':lang}</language>${editions.map(feedItem).join('')}</channel></rss>`
 const html=`<article class="weekly">${back}<h1>Agent Drills Weekly</h1><p class="answer">${t.intro}</p>
 <a class="check-link" href="${esc(service)}" rel="noreferrer">${t.cta} ↗</a>
 <p class="privacy">${t.privacy} <a rel="noreferrer" href="https://feedrabbit.com/pricing">${t.terms}</a></p>
 <a href="${home}weekly.xml">${t.rss}</a>
 <section><small>${t.latest} · ${issue.date}</small><h2>${esc(issue.weekly.subject)}</h2>${story(issue)}
 <a href="${path(issue)}">${t.read} →</a></section>`
 return {...t,xml,html}
}
