import {catalog,languages} from './catalog.js'
import {ui} from './ui.js'
const [id,language='en',mode='preview']=process.argv.slice(2)
if(!languages.includes(language)||!['preview','draft'].includes(mode))throw Error('Use <id> en|es|zh preview|draft')
const x=catalog(language).find(x=>x.id===id)
if(!x)throw Error('Unknown drill')
const root='https://agentdrills.vercel.app'
const u=ui[language]
const unsubscribe={en:'Unsubscribe',es:'Darme de baja',zh:'取消订阅'}[language]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const link=root+'/'+language+'/drills/'+id+'/'
const message={subject:'Agent Drills · '+x.title,html:`<main lang="${language}"><h1>${esc(x.title)}</h1><p>${esc(x.summary)}</p><h2>${u.input}</h2><p>${esc(x.input)}</p><h2>${u.prompt}</h2><blockquote>${esc(x.prompt)}</blockquote><h2>${u.success}</h2><p>${esc(x.success)}</p><p>${u.limit} · ${esc(x.limit)}</p><p><a href="${link}">${u.steps} · ${u.sources}</a></p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">${unsubscribe}</a></main>`}
if(mode==='preview') console.log(JSON.stringify(message))
else{
 const {RESEND_API_KEY,DIGEST_FROM}=process.env
 const segment_id=process.env['RESEND_SEGMENT_'+language.toUpperCase()]
 if(!RESEND_API_KEY||!DIGEST_FROM||!segment_id)throw Error('Resend is not configured')
 const r=await fetch(root+'/'+language+'/v1/'+id+'.json',{signal:AbortSignal.timeout(10000)})
 if(!r.ok||JSON.stringify(await r.json())!==JSON.stringify(x))throw Error('Release mismatch')
 const b=await fetch('https://api.resend.com/broadcasts',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({...message,segment_id,from:DIGEST_FROM,send:false}),signal:AbortSignal.timeout(15000)})
 if(!b.ok)throw Error('Resend HTTP '+b.status)
 console.log('Draft', (await b.json()).id)
}
