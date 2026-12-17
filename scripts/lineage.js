export function lineage(items,base){
 const sources=new Map(),updates=[]
 for(const item of items){
  const drill={id:item.id,title:item.title,href:base+'drills/'+item.id+'/'}
  for(const source of item.sources){
   const url=source.url.split('#')[0]
   if(!sources.has(url))sources.set(url,{...source,url,drills:[]})
   const group=sources.get(url)
   if(!group.drills.some(d=>d.id===item.id))group.drills.push(drill)
  }
  for(const entry of item.updates||[])updates.push({...entry,drill})
 }
 return {sources:[...sources.values()],updates:updates.reverse().sort((a,b)=>b.date.localeCompare(a.date))}
}
