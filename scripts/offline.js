import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {catalog,languages} from './catalog.js'
import {ui} from './ui.js'
const read=p=>readFileSync('dist/'+p,'utf8')
const data=p=>'data:image/svg+xml;base64,'+Buffer.from(read(p)).toString('base64')
rmSync('offline',{recursive:true,force:true})
mkdirSync('offline')
for(const l of languages){
 const items=catalog(l),u=ui[l],home=read(l+'/index.html')
 const detail=items.map(x=>read(l+'/drills/'+x.id+'/index.html').split('<main>')[1].split('</main>')[0]
 .replace(/<a class="guide-link"[^>]*>.*?<\/a>/g,'')
 .replace(/<a class="skip-case"[^>]*>.*?<\/a>/g,'')
 .replace(/id="(answer|method|input|steps|sources|success)"/g, 'id="'+x.id+'-$1"')
 .replace('<article>',`<article hidden id="${x.id}">`)
 .replaceAll('href="/'+l+'/subscribe/"','href="https://agentdrills.vercel.app/'+l+'/subscribe/"')
 .replaceAll('href="/'+l+'/benchmark/"','href="https://agentdrills.vercel.app/'+l+'/benchmark/"')
 .replaceAll('href="/'+l+'/changes/"','href="https://agentdrills.vercel.app/'+l+'/changes/"')
 .replaceAll('id="clip"',`id="clip-${x.id}"`)
 .replaceAll('data-copy="#clip"',`data-copy="#clip-${x.id}"`)
 .replace(/<span class="formats">.*?<\/span>/g,'')).join('')
 const html=home.replace(/<a class="check-link"[^>]*>.*?<\/a>/g,'').replace(/<a class="guide-link"[^>]*>.*?<\/a>/g,'').replace(/<script type="application\/ld\+json">.*?<\/script>/g,'').replace(/<link[^>]*>/g,'').replace(/<script[^>]+><\/script>/g,'').replace('</head>','<style>'+read('style.css')+'</style></head>')
 .replace('src="/mark.svg"','src="'+data('mark.svg')+'"').replace('src="/orbit.svg"','src="'+data('orbit.svg')+'"')
 .replace(/<nav>.*?<\/nav>/,'<nav><a href="#library">'+u.offline+'</a></nav>')
 .replace('<main>','<main><div id="home">').replace('</main>','</div>'+detail+'</main>')
 .replace(/<footer>.*?<\/footer>/,'<footer>Agent Drills · '+u.offline+'</footer>')
 .replaceAll('href="/'+l+'/#library"','href="#library"').replace(/href="\/(en|es|zh)\/"/g,'href="$1.html"')
 .replace(/href="\/(en|es|zh)\/drills\/([a-z0-9-]+)\/"/g,'href="#$2"')
 .replace('</body>',`<script>${read('app.js').split('async function signal')[0]}
 async function signal(){}
 function render(){
 const target=[...document.querySelectorAll('article')].find(a=>a.id===location.hash.slice(1))
 document.getElementById('home').hidden=!!target
 for(const a of document.querySelectorAll('article'))a.hidden=a!==target
 for(const a of document.querySelectorAll('.langs a'))a.href=a.getAttribute('href').split('#')[0]+location.hash
 if(location.hash==='#library')document.getElementById('library').scrollIntoView()
 else scrollTo(0,0)
 }
 addEventListener('hashchange',render);render()
 </script></body>`)
 writeFileSync('offline/'+l+'.html',html)
 writeFileSync('offline/'+l+'.json',JSON.stringify({version:1,language:l,items},null,2))
}
