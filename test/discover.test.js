import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,languages} from '../scripts/catalog.js'
import {discoverPanel} from '../scripts/discover.js'

const drills=['agents-md-byte-limit','claude-code-skill-not-triggering','does-my-skill-help','stale-build']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const caseHTML=(panel,id)=>panel.split('data-discover-case="'+id+'">')[1].split('</details>')[0]

for(const lang of languages){
  test('Discover is an exact contextual slice inside the '+lang+' library',()=>{
    const items=catalog(lang)
    const panel=discoverPanel(lang,items)
    // Gate the actual integration, not only the helper.
    const page=readFileSync('dist/'+lang+'/index.html','utf8')
    assert.equal(page.split('id="discover"').length,2)
    assert(page.includes('<section id="library">'+panel))
    assert.deepEqual([...panel.matchAll(/data-discover-case="([^"]+)"/g)].map(m=>m[1]),[...drills,'cost-gap'])
    for(const id of drills){
      const item=items.find(x=>x.id===id), card=caseHTML(panel,id)
      assert.deepEqual([...card.matchAll(/href="(\/[^"]+)"/g)].map(m=>m[1]),['/'+lang+'/drills/'+id+'/'])
      for(const field of ['summary','input','success','limit'])assert(card.includes(esc(item[field])),field)
      const links=[...card.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1])
      const expected=[esc(item.sources[0].url)]
      if(item.experiment)expected.push(esc(item.experiment.report))
      assert.deepEqual(links,expected)
      assert(card.includes(esc(item.sources[0].title)))
    }
    assert(caseHTML(panel,'agents-md-byte-limit').includes('Codex CLI'))
    assert(!caseHTML(panel,'agents-md-byte-limit').includes('Claude Code'))
    assert(caseHTML(panel,'claude-code-skill-not-triggering').includes('Claude Code'))
    const gap=caseHTML(panel,'cost-gap')
    assert(!gap.includes('href='))
    assert(gap.includes(({en:'No cost drill',es:'no tiene aún un ejercicio de coste',zh:'尚未链接成本练习'})[lang]))
    assert(!/<(?:form|script|input|button)\b|\bdata-(?:copy|vote|filter)=|class="row"/i.test(panel))
  })
}

test('Discover fails closed for missing, ambiguous, wrong-language or incomplete entries',()=>{
  const items=catalog('en')
  const first=items.find(x=>x.id===drills[0])
  assert.throws(()=>discoverPanel('en',items.filter(x=>x!==first)),/Missing or ambiguous/)
  assert.throws(()=>discoverPanel('en',[...items,first]),/Missing or ambiguous/)
  assert.throws(()=>discoverPanel('es',items),/Missing or ambiguous/)
  assert.throws(()=>discoverPanel('xx',items),/Unknown Discover language/)
  assert.throws(()=>discoverPanel('en',items.map(x=>x===first?{...x,sources:[]}:x)),/Incomplete/)
  assert.throws(()=>discoverPanel('en',items.map(x=>x===first?{...x,success:''}:x)),/Incomplete/)
  assert.throws(()=>discoverPanel('en',items.map(x=>x===first?{...x,sources:[{...x.sources[0],url:'javascript:alert(1)'}]}:x)),/Unsafe/)
})

test('Discover escapes catalog text and does not promote a source-based guide to evidence',()=>{
  const items=catalog('en')
  const first=items.find(x=>x.id===drills[0])
  const panel=discoverPanel('en',items.map(x=>x===first?{...x,summary:'<script>bad & "quote"</script>'}:x))
  assert(panel.includes('&lt;script&gt;bad &amp; &quot;quote&quot;&lt;/script&gt;'))
  assert(!panel.includes('<script>'))
  const card=caseHTML(panel,drills[0])
  assert(card.includes('not marked as a reproduced experiment'))
  assert(!card.includes('Reproduction results'))
  assert(caseHTML(panel,'stale-build').includes('Linked reproduction for the cited revision only'))
})
