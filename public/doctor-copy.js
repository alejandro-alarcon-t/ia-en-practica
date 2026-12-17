export const words={
 es:{
 feedback:["Motor local de reglas · Sin modelo de IA", "Después de cambiar una regla y repetir la tarea, ¿cómo respondió tu agente?", "Mejor", "Igual", "Peor", "Opcional. Al pulsar guardamos solo un recuento en Cloudflare por día, versión, idioma y respuesta. El archivo y el informe se quedan en tu dispositivo.", "Gracias por compartir el resultado.", "No se registró la respuesta. Vuelve a intentarlo más tarde.", "Ver evaluación y límites"],
 title:'Revisa tu AGENTS.md',tag:'Análisis local',intro:'¿Tu agente sabe qué probar antes de decir «listo»? Pega las instrucciones y encuentra la primera regla que conviene aclarar.',
 privacy:'El texto se analiza en esta pestaña. No lo enviamos ni lo guardamos. Elimina antes cualquier secreto.',
 placeholder:'Pega aquí tu AGENTS.md o prueba el ejemplo…',sample:'Probar ejemplo',clear:'Borrar',run:'Analizar archivo',edit:'Ir a la línea',report:'Descargar JSON',line:'Línea',missing:'Por revisar',found:'Señales detectadas',review:'Revisa primero',guide:'Ver guía',error:'Usa texto con instrucciones de hasta 64 KiB.',initial:'Qué buscamos',next:'Prueba el cambio',repeat:'Ajusta una sola instrucción. Repite la tarea y comprueba si el agente aporta la evidencia que faltaba.',weekly:'Recibe un ejercicio cada semana',method:'Cómo funciona',limit:'Busca patrones en español, inglés y chino. Las cuatro señales miden cobertura textual. Un ejemplo o una negación pueden dar un falso positivo. Revisa el contexto de cada línea. No ejecuta comandos ni comprueba archivos o reglas heredadas.',cli:'Usar desde la terminal o GitHub',prompt:'Pega instrucciones de prueba o edita el ejemplo. Cada fila enlaza a un ejercicio.',example:'Se aplica a packages/web.\nEjecuta siempre npm test.\nNunca ejecutes npm test.\nNo modifiques el esquema de datos.\nComprueba que todo funciona.',
 rules:{
 scope:['Alcance','Indica la carpeta a la que se aplica la regla. Ejemplo «Se aplica a packages/web».'],
 check:['Comando de comprobación','Sustituye «pasa las pruebas» por el comando documentado del proyecto, por ejemplo npm test.'],
 proof:['Evidencia al terminar','Pide un resultado verificable. Ejemplo «Muestra el código de salida y la primera prueba fallida».'],
 limits:['Límites de actuación','Explicita qué requiere permiso. Ejemplo «Pregunta antes de añadir dependencias».'],
 duplicate:['Instrucción repetida','Comprueba si las líneas idénticas cubren el mismo caso antes de eliminar una.'],
 managers:['Varios gestores de paquetes','Si las carpetas usan gestores distintos, asigna cada comando a su carpeta.'],
 conflict:['Órdenes opuestas','El mismo comando aparece como obligatorio y prohibido. Aclara las condiciones o conserva una sola regla.']}
 },
 en:{
 feedback:["Local rules · No AI model", "After changing one rule and repeating the task, how did your agent perform?", "Better", "Same", "Worse", "Optional. Clicking saves only a count in Cloudflare by day, version, language and answer. Your file and report stay on this device.", "Thanks for sharing the result.", "Could not save your response. Please try again later.", "See evaluation and limitations"],
 title:'Check your AGENTS.md',tag:'Local analysis',intro:'Does your agent know what to test before saying “done”? Paste your instructions and find the first rule worth clarifying.',
 privacy:'Analysis runs in this tab. We never send or store your text. Remove any secrets first.',
 placeholder:'Paste AGENTS.md or try the example…',sample:'Try example',clear:'Clear',run:'Check file',edit:'Go to line',report:'Download JSON',line:'Line',missing:'Review',found:'Signals found',review:'Review first',guide:'Read guide',error:'Enter up to 64 KiB of instructions.',initial:'What we check',next:'Test your change',repeat:'Edit one instruction. Repeat the task and check whether your agent now provides the missing evidence.',weekly:'Get a weekly exercise',method:'How it works',limit:'Looks for English, Spanish and Chinese patterns. The four signals measure text coverage. Examples and negations may trigger false positives. Check the context of each match. Commands, files and inherited rules are never evaluated.',cli:'Run in your terminal or GitHub',prompt:'Paste instructions or edit the example. Each row links to a practical exercise.',example:'Applies to packages/web.\nAlways run npm test.\nNever run npm test.\nDo not edit the database schema.\nMake sure everything works.',
 rules:{
 scope:['Scope','Specify a folder. For example, “Applies to packages/web”.'],
 check:['Verification command','Replace “run tests” with a documented project command, such as npm test.'],
 proof:['Evidence of completion','Ask for a verifiable result. For example, “Report the exit code and the first failing test”.'],
 limits:['Permission boundaries','State when approval is required. For example, “Ask before adding dependencies”.'],
 duplicate:['Repeated instruction','Check whether identical lines cover the same case before removing one.'],
 managers:['Multiple package managers','If different folders use different managers, specify a folder for each command.'],
 conflict:['Opposing instructions','The same command is required and forbidden. Clarify the conditions or keep one rule.']}
 },
 zh:{
 feedback:["本地规则 · 未调用 AI 模型", "调整一条规则并重复任务后，智能体的表现如何？", "更好", "相同", "更差", "自愿反馈。点击后仅在 Cloudflare 按日期、版本、语言和回答累计次数。文件与报告保留在本地。", "感谢反馈。", "反馈未能保存，请稍后重试。", "查看评估和局限性"],
 title:'检查你的 AGENTS.md',tag:'本地分析',intro:'智能体在宣布完成前知道该测试什么吗？粘贴指令，找出最需要澄清的规则。',
 privacy:'仅在当前标签页分析，不会发送或保存文本。请先移除所有密钥和敏感信息。',
 placeholder:'粘贴 AGENTS.md 或试用示例…',sample:'试用示例',clear:'清空',run:'分析文件',edit:'跳转到行',report:'下载 JSON',line:'行',missing:'待检查',found:'已检测到的信号',review:'优先检查',guide:'查看指南',error:'请输入不超过 64 KiB 的指令。',initial:'检查项目',next:'验证修改',repeat:'只调整一条指令。重复任务，检查智能体能否提供之前缺失的证据。',weekly:'每周接收一个练习',method:'工作原理',limit:'根据中英西三种语言的文本模式检测四类线索。示例或否定句可能导致误判，请结合上下文核对。工具不会执行命令、检查文件或判断继承规则。',cli:'在终端或 GitHub 中使用',prompt:'粘贴指令或编辑示例。每一项都附有练习链接。',example:'适用于 packages/web。\n始终运行 npm test。\n禁止运行 npm test。\n不得修改数据库结构。\n确保一切正常。',
 rules:{
 scope:['适用范围','明确指令适用的目录。例如“适用于 packages/web”。'],
 check:['验证命令','把“运行测试”改成项目文档中给出的命令，例如 npm test。'],
 proof:['完成证据','要求提供可验证的结果，例如“报告退出码和首个失败的测试”。'],
 limits:['权限边界','明确哪些操作需要批准，例如“添加依赖前先询问”。'],
 duplicate:['重复指令','先检查相同的行是否适用于相同的情况，再决定是否删除。'],
 managers:['多种包管理器','如果不同目录使用不同的包管理器，请注明每条命令适用的目录。'],
 conflict:['相互矛盾的指令','同一命令被同时要求和禁止。请澄清条件或只保留一条规则。']}
 }
}
