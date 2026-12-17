"""Fingerprint cited passages. Never fetch a target supplied by an article."""
import hashlib
import html
import json
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen

GIST = "karpathy/442a6bf555914893e9891c11519de94f"
REPO = "https://github.com/mattpocock/skills"
RAW = "https://raw.githubusercontent.com/mattpocock/skills/main/"
SKILL = "skills/engineering/improve-codebase-architecture/SKILL.md"
SIMON = "https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/"
QWEN = ["https://qwenlm.github.io/qwen-code-docs/"+lang+"/users/configuration/settings/" for lang in ("en", "zh")]
TARGETS = {
    REPO: RAW+"README.md",
    REPO+"/blob/main/"+SKILL: RAW+SKILL,
    "https://gist.github.com/"+GIST: "https://gist.githubusercontent.com/"+GIST+"/raw",
    SIMON: SIMON,
    **{url: url for url in QWEN},
}


def passage(url, text):
    if url in QWEN:
        rows = [r for r in re.findall(r"<tr\b[^>]*>.*?</tr>", text, re.S)
                if "context.autoCompactThreshold" in r or "contextPercentageThreshold" in r]
        if not rows:
            raise ValueError("settings missing")
        text = " ".join(rows)
    elif url == SIMON:
        text = text.split('<div class="note" data-permalink-context=', 1)[1]
        text, end, _ = text.partition('<div style="margin-top: 2em; display: flex; justify-content: space-between;">')
        if not end:
            raise ValueError("article missing")
    if url in QWEN or url == SIMON:
        text = html.unescape(re.sub("<[^>]+>", " ", text))
    elif "<html" in text[:500].lower():
        raise ValueError("expected markdown")
    text = " ".join(text.split())
    if len(text) < 100:
        raise ValueError("empty response")
    return text


def fetch(url):
    with urlopen(url, timeout=16) as response:
        data = response.read(3_000_001)
        if response.status != 200 or len(data) > 3_000_000:
            raise ValueError("incomplete")
        return data.decode()


def scan(sources, previous, read=fetch):
    state, rows = {}, []
    for url, drills in sorted(sources.items()):
        row = dict(url=url, drills=sorted(drills))
        rows.append(row)
        if url not in TARGETS:
            pinned = re.match(r"https://github\.com/[^/]+/[^/]+/blob/(?:[a-f0-9]{40}|[a-f0-9]{64})/", url)
            row["status"] = "pinned" if pinned else "review"
            continue
        old = previous.get(url)
        if old:
            state[url] = old
        try:
            content = passage(url, read(TARGETS[url]))
        except (OSError, ValueError, IndexError) as err:
            row.update(status="unreachable", error=type(err).__name__)
            continue
        digest = hashlib.sha256(content.encode()).hexdigest()
        state[url] = digest
        row.update(status=("stable" if old == digest else "changed" if old else "new"),
                   previous=old, digest=digest)
    return state, rows


def main():
    sources = {}
    for path in Path("content").glob("*.json"):
        item = json.loads(path.read_text())
        for s in item["sources"]:
            sources.setdefault(s["url"].split("#")[0], set()).add(item["id"])
    cache = Path(".watch/state.json")
    baseline = Path("scripts/source-baseline.json")
    previous = json.loads(baseline.read_text()) if baseline.exists() else {}
    if cache.exists():
        previous.update(json.loads(cache.read_text()))
    state, rows = scan(sources, previous)
    report = dict(checked=datetime.now(timezone.utc).isoformat(),
                  counts=Counter(r["status"] for r in rows), sources=rows)
    Path("reports").mkdir(exist_ok=True)
    Path("reports/freshness.json").write_text(json.dumps(report, indent=2)+"\n")
    cache.parent.mkdir(exist_ok=True)
    cache.write_text(json.dumps(state, indent=2)+"\n")
    for row in rows:
        print("AD_SOURCE", json.dumps(row))
    print("AD_TOTAL", json.dumps(report["counts"]))
    if not any(r.get("digest") for r in rows):
        raise SystemExit("No upstream passages could be checked")


if __name__ == "__main__":
    main()
