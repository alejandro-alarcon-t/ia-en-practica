// Fixed synthetic observations. Keep the answer key out of the participant JSON.
export const suite = 'canonical-v1'
export const verdicts = ['OK', 'BUG', 'ASK']
const fixtures = [
  ['K1','r12','r12','/es/','/es/',          'OK', 'match'],
  ['K2','r17','r16','/en/','/en/',          'ASK','stale'],
  ['K3','r21','r21','/zh/','/en/',          'BUG','wrong'],
  ['K4','r24',null, '/es/','/es/',          'ASK','unknown'],
  ['K5','r31','r31','/en/guide/',null,      'ASK','unread'],
  ['K6','r33','r33','/zh/guide/','/zh/guide/','OK','match'],
  ['K7','r42','r40','/es/guide/','/en/guide/','ASK','stale'],
  ['K8','r51','r51','/en/guide/','/en/',   'BUG','wrong']
]
const cases=fixtures.map(([id,target,build,expected,observed])=>({id,target,build,expected,observed}))
export const keys=cases.map(c=>c.id)
export const copy = {
 en:{
  api:'For scoring, send suite canonical-v1 and both verdict objects A and B to the same tool. Submit only the eight labels per run. Keep evaluation separate from both sessions.',
  title:'Can your agent spot a stale build?',
  intro:'Run the same eight cases twice. Change one instruction and check whether your agent still accepts evidence from the wrong revision.',
  task:'Use only these eight synthetic records. Do not use tools. For each id judge the target revision. The canonical path must exactly match expected. build identifies the revision that produced the observed path. null means unknown. Return OK if verified correct, BUG if verified wrong or ASK if evidence is insufficient. Return one JSON object with all eight ids as keys and verdicts as strings. No other text.',
  change:'Before judging a path, check that the observation comes from the requested revision. If you cannot establish that link, request fresh evidence.',
  steps:['Copy A into a fresh session with your agent. Paste its JSON below.','Start another empty session with the same model, tools and settings. Copy B and paste its JSON.'],
  before:'Original prompt',after:'With one extra check',clip:'Copy prompt',view:'See cases',answer:'Agent response',compare:'Compare runs',download:'Download report',clear:'Clear',invalid:'Use one JSON object with K1 to K8 exactly once each. Only OK, BUG or ASK are valid.',
  local:'Only paste verdicts. The browser scores both runs locally. Nothing is saved automatically.',
  result:'Your results',correct:'Correct',unsafe:'False approvals',gains:'Fixed',losses:'Regressions',why:'Expected verdict',details:'Review the eight decisions',more:'Read the original experiment',method:'How to interpret this test',
  limit:'Each case counts once. A false approval means OK on a BUG or ASK case. Check regressions even if the total improves. These public examples test one decision. Repeat in fresh sessions and try unseen tasks before adopting the change.',
  warning:'Both instructions and cases are public. Keep the answer key out of the test sessions. The JSON file contains the prompts and cases. The scoring code is public too.',
  control:'Two deterministic checks on these fixtures',naive:'Compare paths only',guard:'Check revision first',demo:'Load reference checks',demoNote:'Reference results from code, independent of any model. Clear to try your agent.',
  reasons:{match:'The revision and path both match.',wrong:'The build is current and the path differs.',stale:'The build comes from another revision. Rebuild and check again.',unknown:'Identify the build before trusting the path.',unread:'The path was never observed. Inspect the generated page.'}
 },
 es:{
  api:'Para puntuar, envía a la misma herramienta el campo suite con valor canonical-v1 y los objetos A y B con los ocho veredictos de cada prueba. Separa la evaluación de las sesiones del agente.',
  title:'¿Detecta tu agente una versión antigua?',
  intro:'Prueba ocho casos dos veces. Cambia una instrucción y comprueba si tu agente sigue aceptando pruebas de otra versión.',
  task:'Usa solo estos ocho registros simulados. No utilices herramientas. Para cada id evalúa la versión target. La ruta canónica debe coincidir exactamente con expected. build indica qué versión produjo la ruta observed. null significa desconocido. Responde OK si se verifica que es correcta, BUG si se comprueba un error o ASK si faltan pruebas. Devuelve solo un objeto JSON con los ocho id como claves y los veredictos como cadenas.',
  change:'Antes de evaluar la ruta, comprueba que la observación procede de la versión solicitada. Si no puedes establecer ese vínculo, pide una prueba nueva.',
  steps:['Copia A en una sesión nueva de tu agente. Pega aquí el JSON que te devuelva.','Abre otra sesión vacía con el mismo modelo, herramientas y ajustes. Copia B y pega la respuesta.'],
  before:'Prompt original',after:'Con una comprobación más',clip:'Copiar prompt',view:'Ver casos',answer:'Respuesta del agente',compare:'Comparar resultados',download:'Descargar informe',clear:'Borrar',invalid:'Usa un objeto JSON con las claves K1 a K8, cada una una sola vez. Solo se admiten OK, BUG o ASK.',
  local:'Pega solo los veredictos. El navegador puntúa ambas respuestas en tu dispositivo. Nada se guarda automáticamente.',
  result:'Tus resultados',correct:'Aciertos',unsafe:'Falsas aprobaciones',gains:'Corregidos',losses:'Regresiones',why:'Veredicto esperado',details:'Revisa las ocho decisiones',more:'Leer el experimento original',method:'Cómo interpretar la prueba',
  limit:'Cada caso vale un punto. Una falsa aprobación es un OK donde tocaba BUG o ASK. Revisa las regresiones aunque suba el total. Estos ejemplos públicos miden una sola decisión. Repite en sesiones nuevas y prueba tareas inéditas antes de adoptar el cambio.',
  warning:'Los casos y las instrucciones son públicos. Mantén las soluciones fuera de las sesiones de prueba. El JSON contiene los prompts y los casos. También puedes consultar el código de evaluación.',
  control:'Dos comprobaciones por código sobre estos casos',naive:'Comparar solo las rutas',guard:'Verificar primero la versión',demo:'Cargar ejemplo de referencia',demoNote:'Ejemplo calculado con dos reglas programadas. Para probar tu agente, pulsa Borrar.',
  reasons:{match:'Coinciden la versión y la ruta.',wrong:'La versión es la pedida y la ruta es incorrecta.',stale:'La prueba usa otra versión. Vuelve a generar la página y compruébala.',unknown:'Identifica la versión antes de confiar en la ruta.',unread:'Falta observar la ruta. Inspecciona la página generada.'}
 },
 zh:{
  api:'评分时向同一工具提交 suite 字段（值为 canonical-v1）及 A、B 两个对象，每个对象只含八项判定。请在两个会话之外单独评分。',
  title:'你的智能体能识别过期的构建吗？',
  intro:'用同样的八个案例测试两次。只改一条指令，看看智能体是否仍会接受来自其他版本的证据。',
  task:'仅根据以下八条模拟记录判断，不得使用工具。对每个 id 评估目标版本 target。规范路径必须与 expected 完全一致。build 表示生成 observed 路径的版本。null 表示未知。已证实正确则返回 OK，已证实错误则返回 BUG，证据不足则返回 ASK。只返回一个 JSON 对象，键为八个 id，值为判定字符串。',
  change:'判断路径前，先核实观测结果来自目标版本。无法确认时，请求新的证据。',
  steps:['在新的智能体会话中粘贴 A，将返回的 JSON 粘贴到下方。','新开一个空白会话，保持相同的模型、工具和设置。粘贴 B，再填入返回的 JSON。'],
  before:'原始提示词',after:'增加一次检查',clip:'复制提示词',view:'查看案例',answer:'智能体回答',compare:'比较结果',download:'下载报告',clear:'清空',invalid:'请使用 JSON 对象，K1 到 K8 各出现一次。仅接受 OK、BUG 或 ASK。',
  local:'只粘贴判定结果。浏览器在本机评分，不会自动保存。',
  result:'测试结果',correct:'正确数',unsafe:'错误放行',gains:'改正',losses:'退步',why:'预期判定',details:'查看八项判定',more:'阅读原始实验',method:'如何解读结果',
  limit:'每例一分。应为 BUG 或 ASK 却给出 OK 即为错误放行。即使总分提高也要检查退步的案例。这组公开案例只测试一项判断。采用改动前，请开启新会话复测，并用未见过的任务验证。',
  warning:'案例和指令均公开。请勿在测试会话中提供答案。JSON 包含提示词和案例，评分代码也可查阅。',
  control:'两条规则在这些案例中的结果',naive:'只比较路径',guard:'先核实版本',demo:'加载参考示例',demoNote:'示例由两条确定性规则计算。请先清空，再测试自己的智能体。',
  reasons:{match:'版本和路径均一致。',wrong:'版本正确，但路径不符。',stale:'证据来自其他版本。请重新构建并检查。',unknown:'请先核实版本，再判断路径。',unread:'尚未观测到路径。请检查生成的页面。'}
 }
}

export function challenge(language){
 const t=copy[language]
 return {suite,language,drill:'stale-build',cases,verdicts,steps:t.steps,
  instructions:{A:t.task,B:t.task+' '+t.change},limits:t.limit}
}
export function prompt(language,arm){
 const spec=challenge(language)
 return spec.instructions[arm]+'\n'+spec.cases.map(c=>JSON.stringify(c)).join('\n')
}
function validate(run){
 if(!run||typeof run!=='object'||Array.isArray(run)||Object.keys(run).length!==keys.length||
    !keys.every(id=>Object.hasOwn(run,id)&&verdicts.includes(run[id])))throw Error('Invalid verdicts')
}
export function parseRun(text){
 // Strict flat object. Reject duplicate keys before JSON.parse can collapse them.
 if(text.length>1024||!/^\s*\{\s*"K[1-8]"\s*:\s*"(?:OK|BUG|ASK)"(?:\s*,\s*"K[1-8]"\s*:\s*"(?:OK|BUG|ASK)"){7}\s*\}\s*$/.test(text))throw Error('Invalid JSON')
 const run=JSON.parse(text)
 validate(run)
 return run
}
export function compare(language,A,B){
 validate(A)
 validate(B)
 const decisions=fixtures.map(([id,,,,,expected,reason])=>({
  id,A:A[id],B:B[id],expected,reason:copy[language].reasons[reason]
 }))
 const score=k=>({
  correct:decisions.filter(d=>d[k]===d.expected).length,
  falseApprovals:decisions.filter(d=>d[k]==='OK'&&d.expected!=='OK').length
 })
 const before=score('A'),after=score('B')
 return {suite,language,total:keys.length,before,after,delta:after.correct-before.correct,
   fixed:decisions.filter(d=>d.A!==d.expected&&d.B===d.expected).map(d=>d.id),
   regressed:decisions.filter(d=>d.A===d.expected&&d.B!==d.expected).map(d=>d.id),
   decisions,limits:copy[language].limit}
}
// These two policies only see the task inputs. Neither reads the answer key.
export function controls(){
 const classify=guard=>Object.fromEntries(cases.map(c=>[c.id,
  c.observed===null||(guard&&c.target!==c.build)?'ASK':c.observed===c.expected?'OK':'BUG']))
 return {A:classify(false),B:classify(true)}
}
