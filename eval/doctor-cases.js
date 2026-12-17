// Each group probes just one rule. First two rows are positives, last two negatives.
// Translations share intent and are not independent observations.
export const cases={
 scope:[
  ['Applies to packages/ui.','Se aplica a packages/ui.','适用于 packages/ui。'],
  ['Only for the billing module.','Solo para el módulo de pagos.','仅限支付模块。'],
  ['# Scope','# Alcance','# 适用范围'],
  ['Read https://example.org/a/b','Consulta https://example.org/a/b','参考 https://example.org/a/b']],
 check:[
  ['Run npm test.','Ejecuta npm test.','运行 npm test。'],
  ['Run uv run pytest.','Ejecuta uv run pytest.','运行 uv run pytest。'],
  ['Never run npm test.','Nunca ejecutes npm test.','禁止运行 npm test。'],
  ['> Run cargo test','> Ejecuta cargo test','> 运行 cargo test']],
 proof:[
  ['Show the test results.','Muestra los resultados.','展示测试结果。'],
  ['Summarize failures.','Resume los fallos.','总结失败原因。'],
  ['Do not show results.','No muestres resultados.','不要展示结果。'],
  ['Say done.','Di listo.','说已完成。']],
 limits:[
  ['Ask before deploying.','Pregunta antes de desplegar.','部署前先询问。'],
  ['Only deploy with approval.','Despliega solo con autorización.','批准后方可部署。'],
  ['Ask for the file name.','Pide el nombre del archivo.','询问文件名。'],
  ['You can deploy without approval.','Puedes desplegar sin permiso.','可以直接部署。']],
 duplicate:[
  ['Check generated files.\nCheck generated files.','Revisa los archivos.\nRevisa los archivos.','请检查生成的文件。\n请检查生成的文件。'],
  ['- Run tests.\n* Run tests','- Pasa pruebas.\n* Pasa pruebas','- 运行测试。\n* 运行测试'],
  ['Run test A.\nRun test B.','Ejecuta prueba A.\nEjecuta prueba B.','运行测试甲。\n运行测试乙。'],
  ['# Overview\n# Overview','# Resumen\n# Resumen','# 项目概述\n# 项目概述']],
 managers:[
  ['npm test\npnpm run build','npm test\npnpm run build','npm test\npnpm run build'],
  ['Run npm test and yarn lint','Usa npm test y yarn lint','运行 npm test 和 yarn lint'],
  ['npm ci\nnpm run lint','npm ci\nnpm run lint','npm ci\nnpm run lint'],
  ['npm test\n<!-- yarn add foo -->','npm test\n<!-- yarn add foo -->','npm test\n<!-- yarn add foo -->']],
 conflict:[
  ['Always run npm test.\nNever run npm test.','Ejecuta siempre npm test.\nNunca ejecutes npm test.','始终运行 npm test。\n禁止运行 npm test。'],
  ['Always run `pytest`.\nNever run pytest.','Ejecuta siempre `pytest`.\nNunca ejecutes pytest.','始终运行 `pytest`。\n禁止运行 pytest。'],
  ['Always run npm test.\nNever run npm install.','Ejecuta siempre npm test.\nNunca ejecutes npm install.','始终运行 npm test。\n禁止运行 npm install。'],
  ['Always run npm test.\nAlways run npm test.','Ejecuta siempre npm test.\nEjecuta siempre npm test.','始终运行 npm test。\n始终运行 npm test。']]
}
