import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const source=readFileSync('public/app.js','utf8')
const unescape=s=>s.replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
function library(lang){
  const html=readFileSync('dist/'+lang+'/index.html','utf8')
  const rows=[...html.matchAll(/<a href="[^"]+\/drills\/([^/]+)\/" class="row" data-category="([^"]+)" data-topic="([^"]+)" data-words="([^"]*)">(.*?)<\/a>/gs)].map(m=>({
    id:m[1],hidden:false,dataset:{category:m[2],topic:unescape(m[3]),words:unescape(m[4])},
    innerText:unescape(m[5].replace(/<[^>]*>/g,' '))
  }))
  const query={value:'',focus(){this.focused=true}}
  const count={},empty={},reset={}
  const buttons=[...html.matchAll(/<button data-filter="([^"]*)" aria-pressed="([^"]*)">/g)].map(m=>({
    dataset:{filter:unescape(m[1])},pressed:m[2],setAttribute(k,v){assert.equal(k,'aria-pressed');this.pressed=v},click(){this.onclick()}
  }))
  const map={'#search':query,'#count':count,'#empty':empty,'#reset':reset,'[data-filter]':buttons[0]}
  const document={querySelector:s=>map[s]||null,querySelectorAll:s=>s==='.row'?rows:s==='[data-filter]'?buttons:[],body:{dataset:{lang}}}
  vm.runInNewContext(source,{document})
  assert(rows.length>=17)
  const visible=()=>rows.filter(r=>!r.hidden).map(r=>r.id).sort()
  const search=value=>{query.value=value;query.oninput();assert.equal(count.textContent,String(visible().length).padStart(2,'0'));return visible()}
  return {rows,query,count,empty,buttons,reset,visible,search,choose:id=>buttons.find(b=>b.dataset.filter===rows.find(r=>r.id===id).dataset.topic).click()}
}

for(const lang of ['en','es','zh']){
  test('Library finds original source titles and issue IDs · '+lang,()=>{
    const l=library(lang)
    assert.deepEqual(l.search('About protected branches'),['codex-review-loop'])
    assert.deepEqual(l.search('#51247'),['codex-review-loop'])
    assert.deepEqual(l.search('Testing Agent Skills Systematically'),['does-my-skill-help'])
    assert.deepEqual(l.search('LLM Wiki'),['context-map','living-wiki'])
    assert.deepEqual(l.search('All Code Is Slop'),['agent-instructions','duplicate-orders','enforce-rules','stale-build'])
    assert.equal(l.empty.hidden,true)
  })
  test('Library category, author and reset remain usable · '+lang,()=>{
    const l=library(lang)
    assert(l.search('Lauren Tan').includes('agent-instructions'))
    l.choose('model-evals')
    assert.deepEqual(l.search('Lauren Tan'),['stale-build'])
    assert.deepEqual(l.search('source-canary-nonexistent'),[])
    assert.equal(l.empty.hidden,false)
    assert.equal(l.count.textContent,'00')
    l.reset.onclick()
    assert.equal(l.query.value,'')
    assert(l.query.focused)
    assert.deepEqual(l.visible(),l.rows.map(r=>r.id).sort())
    assert.equal(l.buttons[0].pressed,'true')
    assert.equal(l.empty.hidden,true)
  })
}

for (const lang of ['en', 'es', 'zh']) {
  test('Problem families cover each catalog practice once · ' + lang, () => {
    const home = readFileSync('dist/' + lang + '/index.html', 'utf8')
    const catalog = JSON.parse(readFileSync('dist/' + lang + '/v1/index.json', 'utf8'))
    const groups = [...home.matchAll(/<details name="problem" class="problem">([\s\S]*?)<\/details>/g)]
    const paths = groups.flatMap(([, group]) => {
      assert.match(group, /<summary>[^<]+<\/summary>/)
      const links = [...group.matchAll(/<a href="([^"]+)"/g)]
      assert(links.length > 0)
      return links.map(([, path]) => path)
    })
    assert.deepEqual(paths.sort(), catalog.items.map(item => '/' + lang + '/drills/' + item.id + '/').sort())
  })
}
