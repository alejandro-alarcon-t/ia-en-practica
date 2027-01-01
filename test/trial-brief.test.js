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
