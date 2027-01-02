import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,languages} from '../scripts/catalog.js'
import {ui} from '../scripts/ui.js'

const selected=['agents-md-byte-limit','claude-code-skill-not-triggering','does-my-skill-help','stale-build']
const words={
  en: ['Copy trial brief','outcome not yet verified in your setup','Copying it is not installing or verifying anything.','Source-based guidance; no linked reproduced experiment is marked.','Linked reproduction is evidence for its cited revision only, not for your setup.','Limits and stop conditions','Start in read-only mode.'],
  es: ['Copiar ficha de ensayo','resultado aún no verificado en tu entorno','Copiarla no instala ni verifica nada.','Guía basada en fuentes; no hay experimento reproducido enlazado que esté marcado como tal.','La reproducción enlazada aporta evidencia solo para la revisión citada, no para tu entorno.','Límites y condiciones de parada','Empieza en modo de solo lectura.'],
  zh: ['复制试验简报','尚未在你的环境中验证结果','复制并不等同于安装或验证。','基于来源的指南；未标记有链接的复现实验。','链接的复现仅为所引用的修订版本提供证据，而不是你的环境。','限制和停止条件','先以只读模式开始。']
}
// Independent result labels and blank evidence fields for the local worksheet.
const localRecord={
  en: {heading:'Local trial record',intro:'capture the baseline before a change',status:'Result: Not tested',fields:['Task(s) and success checks','Setup (revision, model, effort and harness)','Baseline','Approved reversible change and rollback','Retest','Limits, deviations and new failures'],states:['Keep Not tested until a retest is run','inconclusive (missing or non-comparable evidence)','valid only in this local setup (all acceptance checks pass without new failures)','rejected (failed checks or violated limits)','neither copying nor a local result proves ongoing adoption','not on this site','never include secrets or personal data']},
  es: {heading:'Registro local del ensayo',intro:'anotar la línea base antes del cambio',status:'Resultado: No probado',fields:['Tarea(s) y comprobaciones de éxito','Entorno (revisión, modelo, esfuerzo y harness)','Línea base','Cambio reversible aprobado y cómo revertirlo','Repetición de la prueba','Límites, desviaciones y nuevos fallos'],states:['Mantén No probado hasta repetir la prueba','inconcluso (evidencia insuficiente o no comparable)','válido solo en este entorno local (se cumplen todos los criterios sin nuevos fallos)','rechazado (fallan comprobaciones o se incumplen límites)','ni una copia ni un resultado local demuestran adopción continuada','no en esta web','nunca incluyas secretos ni datos personales']},
  zh: {heading:'本地试验记录',intro:'在变更前记录基线并与复测结果对比',status:'结果：未试验',fields:['任务和成功检查项','环境（修订版本、模型、推理力度和运行框架）','基线','已批准的可逆变更和回滚方式','复测','限制、偏差和新增失败'],states:['复测前保持未试验','结论不明确（证据不足或不可比较）','仅在此本地环境中有效（通过所有验收检查且无新增失败）','拒绝（检查失败或违反限制）','复制或本地结果均不能证明持续采用','不是在本网站填写','不要包含秘密或个人数据']}
}
function assertLocalRecord(lang,payload,intro){
  const r=localRecord[lang]
  assert(intro.includes(r.intro),'Visible instructions must record the baseline before making a change')
  const start=payload.indexOf('\n\n'+r.heading)
  assert(start>=0,'Trial brief omitted local result worksheet')
  const worksheet=payload.slice(start)
  assert.equal(payload.indexOf('\n\n'+r.heading,start+1),-1)
  assert.equal(worksheet.split('\n').filter(line=>line===r.status).length,1)
  const rows=worksheet.split('\n').filter(line=>line.startsWith('- '))
  assert.equal(rows.length,r.fields.length)
  for(const [i,label] of r.fields.entries()){
    assert(rows[i].startsWith('- '+label), 'Missing field: '+label)
    assert(rows[i].endsWith(': __________'),'Evidence must be blank, not a fabricated measurement')
  }
  for(const phrase of r.states)assert(worksheet.includes(phrase),'Worksheet omitted caution or result state: '+phrase)
}
// Check the meaning of the standalone status paragraph without pinning its exact wording.
const statusMeaning={
  en: [/propos\w*.*trial/i,/receiv\w*.*(?:does not|doesn’t|doesn't)/i,/install/i,/run|execut/i,/verif|validat/i,/adopt/i,/your (?:setup|environment)/i],
  es: [/propon\w*.*ensayo/i,/recib\w*.*no implica/i,/instal/i,/ejecut/i,/valid|verific/i,/adopt/i,/tu entorno/i],
  zh: [/试验.*提案/,/收到.*(?:并不|不)意味着/,/安装/,/运行|执行/,/验证/,/采用/,/自己的环境/]
}
const read=path=>readFileSync('dist/'+path,'utf8')
const unescape=s=>s.replace(/&(?:amp|lt|gt|quot);/g,ch=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"'})[ch])
for(const lang of languages){
  for(const drillId of selected)test(lang+' '+drillId+' copies the exact scope, acceptance and evidence of a trial',()=>{
    const x=catalog(lang).find(d=>d.id===drillId)
    const home=read(lang+'/index.html')
    assert(home.includes('data-discover-case="'+drillId+'"'))
    assert(home.includes('href="/'+lang+'/drills/'+drillId+'/"'))
    const html=read(lang+'/drills/'+drillId+'/index.html')
    const buttons=[...html.matchAll(/<button data-copy="#clip" data-item="([^"]+)">([^<]+)<\/button>/g)]
    assert.equal(buttons.length,1)
    assert.equal(buttons[0][1],drillId)
    assert.equal(unescape(buttons[0][2]),words[lang][0])
    const payload=unescape(html.match(/<pre id="clip">([\s\S]+?)<\/pre>/)[1])
    assertLocalRecord(lang,payload,html)
    const status=payload.split('\n\n')[2]
    assert(statusMeaning[lang].every(part=>part.test(status)), 'Copy must describe a proposal without implying installation, execution, verification or adoption')
    for(const value of [x.title,x.input,x.prompt,x.success,x.limit,...x.steps,words[lang][1],words[lang][5],words[lang][6]])
      assert(payload.includes(value),'Copy omitted canonical field or mandatory scope: '+value)
    for(const s of x.sources)for(const value of [s.author,s.title,s.url])assert(payload.includes(value),'Copy omitted source reference '+value)
    assert(html.includes(words[lang][2]),'Copy UI must not imply installation or verification')
    if(x.experiment){
      for(const value of [words[lang][4],x.experiment.revision,x.experiment.report,x.experiment.script])assert(payload.includes(value))
      assert(!payload.includes(words[lang][3]))
    }else{
      assert(payload.includes(words[lang][3]))
      assert(!payload.includes(words[lang][4]),'Source guidance must not masquerade as reproduced experiment')
    }
    // Prompt and data formats remain the existing artifacts; the brief is a handoff only.
    assert.deepEqual(JSON.parse(read(lang+'/v1/'+x.id+'.json')),x)
    assert(read(lang+'/v1/'+x.id+'.md').includes(x.prompt))
  })
  test(lang+' non-Discover drills keep the original copy action and catalog',()=>{
    for(const x of catalog(lang).filter(x=>!selected.includes(x.id))){
      const html=read(lang+'/drills/'+x.id+'/index.html')
      assert(html.includes('data-copy="#clip" data-item="'+x.id+'">'+ui[lang].copy+'<'))
      assert.equal(unescape(html.match(/<pre id="clip">([\s\S]+?)<\/pre>/)[1]),x.prompt)
      assert.deepEqual(JSON.parse(read(lang+'/v1/'+x.id+'.json')),x)
    }
  })
}
