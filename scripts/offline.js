import {readFileSync,writeFileSync} from 'node:fs'
import {catalog} from './catalog.js'
const read=p=>readFileSync('dist/'+p,'utf8')
const home=read('index.html')
const detail=catalog.map(x=>read('p/'+x.id+'/index.html').split('<main>')[1].split('</main>')[0]
.replace('<article>',`<article hidden id="${x.id}">`)
.replaceAll('id="clip"',`id="clip-${x.id}"`)
.replaceAll('data-copy="#clip"',`data-copy="#clip-${x.id}"`)
.replace(/<a href="\/v1\/[^<]+<\/a> · <a href="\/v1\/[^<]+<\/a>/g,'')).join('')
const data=p=>'data:image/svg+xml;base64,'+Buffer.from(read(p)).toString('base64')
const html=home.replace(/<link[^>]*>/g,'').replace(/<script[^>]+><\/script>/,'<style>'+read('style.css')+'</style>')
.replace('src="/mark.svg"','src="'+data('mark.svg')+'"').replace('src="/orbit.svg"','src="'+data('orbit.svg')+'"')
.replace(/<nav>.*<\/nav>/,'<nav><a href="#archivo">Biblioteca sin conexión</a></nav>')
.replace('<main>','<main><div id="home">').replace('</main>','</div>'+detail+'</main>')
.replace(/<footer>.*<\/footer>/,'<footer>Traza · Edición sin conexión</footer>')
.replaceAll('href="/#archivo"','href="#archivo"').replaceAll('href="/"','href="#"')
.replace(/href="\/p\/([a-z0-9-]+)\/"/g,'href="#$1"')
.replace('</body>',`<script>${read('app.js')}
function render(){
const target=[...document.querySelectorAll('article')].find(a=>a.id===location.hash.slice(1))
document.getElementById('home').hidden=!!target
for(const a of document.querySelectorAll('article'))a.hidden=a!==target
if(location.hash==='#archivo')document.getElementById('archivo').scrollIntoView()
else scrollTo(0,0)
}
addEventListener('hashchange',render);render()
</script></body>`)
writeFileSync('traza.html',html)
writeFileSync('traza.json',JSON.stringify({version:1,language:'es',items:catalog},null,2))
