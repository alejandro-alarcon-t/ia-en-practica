import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {ids,diagnose,messages} from '../public/checkup.js'
const ui=readFileSync(new URL('../public/checkup-ui.js',import.meta.url),'utf8')

function render(language, values, getDiagnosis=diagnose) {
 const elements = new Map()
 const el = id => {
  if (!elements.has(id)) elements.set(id, {textContent:'', hidden:false, previousElementSibling:{hidden:false}, focus(){}})
  return elements.get(id)
 }
 const form = el('check-form')
 form.querySelector = () => ({})
 const follow = el('follow-up')
 follow.reset = () => {}
 const count = Object.fromEntries(ids.map((id,i)=>[id,values[i]]))
 const source = ui.replace(/^import .* from '.\/checkup\.js'\n/, '')
 vm.runInNewContext(source, {
  ids, diagnose:getDiagnosis, messages,
  document: {body:{dataset:{lang:language}},getElementById:el,querySelector:el},
  localStorage:{getItem:()=>null},
  FormData:class {get(id){return JSON.stringify(count[id])} has(id){return Object.hasOwn(count,id)}},
  URL,
 })
 form.onsubmit({preventDefault(){}})
 return {el,data:diagnose(language,count)}
}
for (const language of ['en','es','zh']) {
 for (const [status, values] of [
  ['maintain',[0,0,0,0,0]],
  ['observe',[0,0,null,0,0]],
  ['trial',[1,0,null,0,0]],
 ]) test(language+' · show a measure for '+status+' without enabling an unsupported trial',()=>{
  const {el,data}=render(language,values)
  assert.equal(data.status,status)
  assert.ok(data.measure.trim())
  assert.equal(el('measure').textContent,data.measure)
  assert.equal(el('measure').previousElementSibling.hidden,false)
  assert.equal(el('open-drill').hidden,status!=='trial')
  assert.equal(el('follow-up').hidden,status!=='trial')
 })
}

test('An absent measure does not leave an empty heading',()=>{
 const {el}=render('en',[0,0,0,0,0],(...args)=>({...diagnose(...args),measure:''}))
 assert.equal(el('measure').textContent,'')
 assert.equal(el('measure').previousElementSibling.hidden,true)
})
