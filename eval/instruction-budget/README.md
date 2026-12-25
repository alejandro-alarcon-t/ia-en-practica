# Codex CLI · 32 KiB

[Results · Resultados · 结果](results.json) · [OpenAI](https://developers.openai.com/codex/agent-configuration/agents-md) · [Reader problem · Consulta · 问题](https://github.com/openai/codex/issues/37956)

| Starting condition / Condición / 条件 | Full target rule / Regla completa / 完整规则 |
|---|---|
| 30,720 + 2,560 | 0/3 |
| −511 B | 0/3 |
| −512 B | 3/3 |
| Restored / Restaurado / 恢复 | 0/3 |
| web/ before and after / antes y después / 前后 | 3/3 → 3/3 |

**EN** · The synthetic loader check uses Codex CLI 0.172.0-alpha.2 and a clean home. In each of ten conditions we rendered the prompt three times. The independent variable is the text preceding an unchanged local rule. The three renders are repeatability checks. No model answered. The existing instruction_budget tests compare byte predictions against the same fixtures, not a held-out sample.

**ES** · Con Codex CLI 0.172.0-alpha.2 y un entorno vacío se inspeccionó tres veces la entrada de cada uno de diez casos sintéticos. Se cambió el texto anterior a la regla local manteniéndola idéntica. Las repeticiones comprueban reproducibilidad. Ningún modelo respondió. El diagnóstico se contrasta con esos mismos ejemplos, sin muestra independiente.

**中文** · 在空白配置下使用 Codex CLI 0.172.0-alpha.2，对十种合成条件分别检查三次输入。只调整规则前面的文字，保留本地规则。三次重复用于验证可复现性。没有模型作答。诊断与同一批样本对照，未用独立样本。

## Reproduce / Reproducir / 复现

Run from the repo root · Desde la raíz · 在仓库根目录运行

```sh
python3 eval/instruction-budget/reproduce.py
npm run check
```

## Blind comparison · Comparación ciega · 盲测

```sh
python3 eval/instruction-budget/compare.py es A --round 1
python3 eval/instruction-budget/compare.py es B --round 1
python3 eval/instruction-budget/compare.py es score < response.json
```

**EN** · Use en, es or zh. Only give the printed packet to a fresh session outside this repository. No tools, no other context. Same model, version and settings in A and B. B adds the published-format diagnostic prompt. Alternate order over three rounds. Record invalid responses as failures. Count exact cause and byte decisions, false size diagnoses and unnecessary cuts. Review explanations separately. Inspect individual regressions. A tie gives no evidence of added value.

**ES** · Entrega solo la salida de cada variante a una sesión nueva fuera del repositorio, sin herramientas ni contexto adicional. Mismo modelo, versión y ajustes. B añade el prompt de diagnóstico de la ficha. Alterna el orden en tres rondas. Cuenta las respuestas inválidas como fallos. Mide aciertos de causa y bytes, falsos diagnósticos de tamaño y recortes innecesarios. Revisa las explicaciones y regresiones por separado. Un empate no acredita valor añadido.

**中文** · 每次在仓库外新建会话，只提供打印的题目，禁用工具，不加其他上下文。固定模型、版本和配置。B 组添加指南的诊断提示词。三轮交替顺序。无效回答计为失败。记录原因及字节数均正确的案例、大小误判和多余删减。另行复核理由及退步案例。平局无法证明额外价值。
