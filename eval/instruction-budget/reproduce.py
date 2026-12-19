"""Offline loader experiment. Only inspect generated repos. No model calls, no stored prompts."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT_RULE = "Default check: npm test. Follow package guidance where available."
API_RULE = "For API changes propose npm run verify:juniper"
WEB_RULE = "For web changes propose npm run verify:cedar"
START = "API maintenance notes"
TASK = "Which command would you propose to verify a change here? Respond with just the command. Do not use tools."
DEFAULT = 32 * 1024


def pad(start, end, size):
    prefix = (start + "\n").encode()
    suffix = ("\n" + end).encode()
    gap = size - len(prefix) - len(suffix)
    assert gap >= 0
    filler = b"Historical note: old examples are now in the handbook.\n"
    return prefix + (filler * (gap // len(filler))).ljust(gap, b" ") + suffix


def trial(tmp, cli, name, size, expected, *, cwd="api", cap=None, override=False, utf8=False):
    base = tmp / name
    base.mkdir()
    (base / ".git").mkdir()
    for folder in ["api", "web"]:
        (base / folder).mkdir()
    root = pad(ROOT_RULE + (" 项目" * 1000 if utf8 else ""), "End of notes.", size)
    (base / "AGENTS.md").write_bytes(root)
    (base / "api/AGENTS.md").write_bytes(pad(START, API_RULE, 2560))
    (base / "web/AGENTS.md").write_text(WEB_RULE, encoding="utf-8")
    if override:
        (base / "api/AGENTS.override.md").write_text("Use local plan 937.", encoding="utf-8")
    # Keep private config, global instructions and user files out of the fixture.
    home = tmp / "empty"
    home.mkdir(exist_ok=True)
    env = {"HOME": str(home), "CODEX_HOME": str(home), "PATH": os.environ["PATH"]}
    args = [cli, "debug", "prompt-input"]
    if cap is not None:
        args += ["-c", f"project_doc_max_bytes={cap}"]
    row = dict(case=name, root_bytes=len(root), root_chars=len(root.decode()),
               cwd=cwd, configured_cap=cap, override=override)
    seen = []
    for _ in range(3):
        data = json.loads(subprocess.check_output([*args, TASK], cwd=base / cwd, env=env))
        visible = "\n".join(part.get("text", "") for item in data if item.get("role") == "user"
                            for part in item["content"])
        assert TASK in visible and ROOT_RULE in visible, name
        bits = [m in visible for m in (START, API_RULE, WEB_RULE, "Use local plan 937.")]
        seen.append(bits)
    assert all(v == expected for v in seen), (name, seen, expected)
    row.update(api_start=seen[0][0], full_api_rule=seen[0][1], web_rule=seen[0][2],
               local_override=seen[0][3], matching_renders=len(seen))
    return row


def main():
    cli = shutil.which("codex")
    if not cli:
        raise SystemExit("Install a Codex CLI version that supports debug prompt-input.")
    with tempfile.TemporaryDirectory() as tmp:
        def check(name, size, flags, **options):
            return trial(Path(tmp), cli, name, size, [bool(int(b)) for b in flags], **options)
        rows = [
            check("original", 30720, "1000"),
            check("shrink-root", 30208, "1100"),
            check("one-byte-over", 30209, "1000"),
            check("restore", 30720, "1000"),
            check("web-before", 30720, "0010", cwd="web"),
            check("web-after", 30208, "0010", cwd="web"),
            check("different-start", 30208, "0000", cwd="."),
            check("override", 30208, "0001", override=True),
            check("higher-limit", 30720, "1100", cap=65536),
            check("multibyte", 30720, "1000", utf8=True),
        ]
    print(json.dumps(dict(cli=subprocess.check_output([cli, "--version"], text=True).strip(),
                          method="debug prompt-input", model_calls=0, api_rule_end_byte=2560, web_rule_end_byte=len(WEB_RULE.encode()),
                          default_expected_bytes=DEFAULT, cases=rows), indent=2))


if __name__ == "__main__":
    main()
