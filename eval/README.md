# AGENTS.md Doctor · 1.1.0

| Suite | Version | Correct / Total | FP | FN | Precision | Recall | F1 |
|---|---|---:|---:|---:|---:|---:|---:|
| [Development](doctor-cases.js) | [1.0](baseline.json) | 60 / 84 | 11 | 13 | 72.5% | 69.0% | 70.7% |
| Development | [1.1](reference.json) | 81 / 84 | 0 | 3 | 100% | 92.9% | 96.3% |
| [Additional phrases](transfer.js) | [1.0](transfer-baseline.json) | 24 / 42 | 9 | 9 | 57.1% | 57.1% | 57.1% |
| Additional phrases | [1.1](transfer-reference.json) | 28 / 42 | 9 | 5 | 64% | 76.2% | 69.6% |

## English

The local rules engine makes zero model calls. Each check labels one rule in one synthetic example. The 28 development examples guided fixes. We wrote 14 additional examples after freezing the changes. Each appears in three languages. The translations overlap, and these small hand-written suites cannot measure task success on real repositories. For example, “Skip npm run check today” still triggers a verification signal. Confirm results manually. Future improvements need fresh examples.

Optional feedback records a daily total for each version, interface language and answer (better, same or worse after retrying). It does not collect source text, findings or visitor IDs. Votes are self-selected and can repeat. The network provider processes requests. No votes go to Langfuse.

## Español

El motor local aplica reglas sin llamar a modelos. Cada comprobación etiqueta una regla en un ejemplo sintético. Usamos 28 ejemplos para mejorar las reglas y escribimos otros 14 una vez fijados los cambios. Cada ejemplo aparece en tres idiomas. Las traducciones se solapan y estas muestras pequeñas no miden el éxito de tareas reales. Por ejemplo, «Omite npm run check hoy» todavía cuenta como señal de verificación. Comprueba los resultados manualmente. Para evaluar futuras mejoras hacen falta ejemplos nuevos.

El voto opcional acumula totales por día, versión, idioma de interfaz y respuesta (mejor, igual o peor al repetir). No recogemos texto, hallazgos ni identificadores de visitantes. La muestra es voluntaria y puede incluir repeticiones. El proveedor de red procesa las solicitudes. Ningún voto se envía a Langfuse.

## 简体中文

本地规则引擎不调用模型。每项检查只针对合成示例中的一条规则。先用 28 个示例改进规则，固定修改后又编写了 14 个新示例。每例有三种语言。译文并非独立样本，这些小规模测试无法衡量真实项目中的任务成功率。例如“今天跳过 npm run check”仍被视为验证信号。请人工核对结果，后续改进需要新的示例。

可选反馈按日期、版本、界面语言和回答（重试后更好、相同或更差）累计，不收集原文、分析结果或访客标识。投票为自愿参与，可能重复。网络提供商会处理请求。投票不会发送至 Langfuse。

## CI · Langfuse

```sh
sh .codex/preflight.sh
node --test test/eval.test.js test/preflight.test.js
```

[GitHub Actions](../.github/workflows/check.yml) · [OTLP](https://langfuse.com/integrations/native/opentelemetry) · [Scores](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)

- EN · Preflight requires both reports from the current run to pass their reference checks before replacing the files in `reports/`. CI retains reports for 30 days. Optional Langfuse export on main pushes only sends synthetic summary metrics, dataset name and commit. Use a dedicated project. Set the regional URL as a repository variable and store both keys as Actions secrets.
- ES · El control inicial comprueba ambos informes de la ejecución actual contra sus referencias antes de sustituir los archivos de `reports/`. La CI conserva los informes 30 días. La exportación opcional a Langfuse al publicar en main solo incluye métricas sintéticas agregadas, nombre del conjunto y revisión. Usa un proyecto dedicado. Guarda la URL regional como variable del repositorio y las claves como secretos de Actions.
- 中文 · 预检将本次运行生成的两份报告分别与基准进行核对，全部通过后才会替换 `reports/` 中的文件。CI 保留报告 30 天。可选的 Langfuse 导出仅在推送至 main 时发送合成测试汇总指标、数据集名称和提交版本。请使用独立项目，将区域地址保存为仓库变量，两把密钥保存为 Actions 机密。

| Type | Name |
|---|---|
| Variable | `DOCTOR_LANGFUSE_BASE_URL` |
| Secret | `DOCTOR_LANGFUSE_PUBLIC_KEY` |
| Secret | `DOCTOR_LANGFUSE_SECRET_KEY` |
