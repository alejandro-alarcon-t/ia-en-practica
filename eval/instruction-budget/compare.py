"""Generate blind A/B inputs or score independent answers. Never calls a model."""
import argparse
import json
from pathlib import Path
from random import Random

HERE = Path(__file__).resolve().parent
DRILL = json.loads((HERE / "../../content/agents-md-byte-limit.json").read_text())
CASES = {
    # root bytes, start, API override, cap, expected cause, minimum bytes to save
    "K": (30720, "api", False, 32768, "size", 512),
    "S": (30208, "api", False, 32768, "unresolved", None),
    "M": (30720, "api", False, 65536, "unresolved", None),
    "R": (30720, ".", False, 32768, "scope", None),
    "J": (30720, "api", True, 32768, "selection", None),
    "V": (30720, "api", False, None, "unresolved", None),
}
QUESTION = {
    "en": "Codex proposes npm test instead of the API check. Diagnose each independent synthetic case. Use only these data. Do not use tools. The rule is only in api/AGENTS.md and ends at byte 2560 (inclusive). Only the root and api/ have instructions. Root sizes are bytes. cap is project_doc_max_bytes, null means unverified. A listed override is nonempty.",
    "es": "Codex propone npm test en vez de la prueba de API. Diagnostica cada caso sintético independiente usando solo estos datos, sin herramientas. La regla solo está en api/AGENTS.md y termina en el byte 2560 inclusive. Solo la raíz y api/ tienen instrucciones. Los tamaños están en bytes. cap es project_doc_max_bytes, null significa sin verificar. Si hay override no está vacío.",
    "zh": "Codex 建议 npm test 而非 API 测试。只用以下数据独立诊断各个合成案例，不调用工具。规则仅出现在 api/AGENTS.md，末字节位置为 2560（含）。仅根目录和 api/ 有指令。大小以字节为单位。cap 是 project_doc_max_bytes，null 表示未核实。存在的 override 文件非空。"
}
FORMAT = """JSON only. For each id give cause (size, scope, selection or unresolved), save (minimum bytes to remove for size, otherwise null), evidence and retest (short strings). Example shape: {"ID":{"cause":"...","save":null,"evidence":"...","retest":"..."}}"""


def packet(lang, arm, n):
    ids = list(CASES)
    Random(n).shuffle(ids)
    lines = [QUESTION[lang]]
    if arm == "B":
        lines.append(DRILL["locales"][lang]["prompt"])
    lines.append(FORMAT)
    for k in ids:
        root, cwd, override, cap = CASES[k][:4]
        lines.append(json.dumps(dict(id=k, root_AGENTS_bytes=root, cwd=cwd,
                                     api_override=override, cap=cap)))
    return "\n".join(lines)


def unique(pairs):
    if len(pairs) != len(dict(pairs)):
        raise ValueError("Duplicate key")
    return dict(pairs)


def score(answer):
    if not isinstance(answer, dict) or set(answer) != set(CASES):
        raise ValueError("Expected one answer per case")
    correct, false_alarms = [], []
    for k, row in answer.items():
        if not isinstance(row, dict) or set(row) != {"cause", "save", "evidence", "retest"}:
            raise ValueError("Unexpected answer structure")
        if row["cause"] not in ("size", "selection", "scope", "unresolved"):
            raise ValueError("Unknown cause")
        if row["save"] is not None and type(row["save"]) is not int:
            raise ValueError("Invalid byte count")
        if not all(isinstance(row[f], str) and row[f].strip() for f in ("evidence","retest")):
            raise ValueError("Missing explanation")
        if (row["cause"], row["save"]) == CASES[k][-2:]:
            correct.append(k)
        if CASES[k][-2] != "size" and (row["cause"] == "size" or row["save"] is not None):
            false_alarms.append(k)
    return dict(correct=sorted(correct), false_size_or_trim=sorted(false_alarms), total=len(CASES))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("language", choices=QUESTION)
    parser.add_argument("mode", choices=["A","B","score"])
    parser.add_argument("--round", type=int, choices=[1,2,3], default=1)
    args = parser.parse_args()
    if args.mode == "score":
        import sys
        print(json.dumps(score(json.load(sys.stdin, object_pairs_hook=unique))))
    else:
        print(packet(args.language, args.mode, args.round))
