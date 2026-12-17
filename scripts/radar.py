"""Generate review links from public sources only. Nothing here publishes a drill."""
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tarfile
import tempfile
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import xml.etree.ElementTree as ET

REVISION = '736e2ea715d52645f14542f448980166d49d5a05'
SHA256 = 'e969b9c3ac004191cf78eba3d69d9a263673e989991f7ebcc69c4b2ea004c77a'
REPO = 'mattpocock/skills'
TODAY = dt.datetime.now(dt.timezone.utc).date()
START = TODAY - dt.timedelta(days=30)


def retrieve(url, limit):
    headers = {'User-Agent': 'AgentDrills/1.0'}
    if url.startswith(f'https://api.github.com/repos/{REPO}/commits?') and os.getenv('GH_READ_TOKEN'):
        headers['Authorization'] = 'Bearer ' + os.environ['GH_READ_TOKEN']
    with urlopen(Request(url, headers=headers), timeout=40) as res:
        data = res.read(limit+1)
        if len(data) > limit:
            raise ValueError('oversize')
        return data


def prepare(folder):
    url = f'https://codeload.github.com/mvanhorn/last30days-skill/tar.gz/{REVISION}'
    archive = retrieve(url, 80_000_000)
    if hashlib.sha256(archive).hexdigest() != SHA256:
        raise ValueError('unexpected last30days release')
    path = folder / 'source.tar.gz'
    path.write_bytes(archive)
    prefix = f'last30days-skill-{REVISION}/skills/last30days/'
    with tarfile.open(path) as tar:
        for member in tar:
            if member.isfile() and member.name.startswith(prefix+'scripts/'):
                tar.extract(member, folder, filter='data')
    return folder / prefix / 'scripts/last30days.py'


def in_range(date):
    return START <= dt.date.fromisoformat(date) <= TODAY


def community(engine, folder, topic):
    # No inherited host accounts, git tools, browser sessions or API credentials.
    env = dict(HOME=str(folder), PATH='/nonexistent', FROM_BROWSER='off',
               AGENTCOOKIE='off', REDDIT_BROWSER_CONSENT='false', CI='true',
               LAST30DAYS_AUTO_CAPTURE='off', LAST30DAYS_LIBRARY_CONTEXT='off',
               LAST30DAYS_MEMORY_DIR='')
    for key in ('HTTPS_PROXY', 'SSL_CERT_FILE'):
        if os.environ.get(key):
            env[key] = os.environ[key]
    result = subprocess.run([sys.executable, str(engine), topic, '--quick',
                             '--search=hackernews', '--days=30', '--auto-resolve',
                             '--save-dir=', '--emit=json', '--json-profile=raw'],
                            env=env, cwd=folder, timeout=130, capture_output=True, check=True)
    data = json.loads(result.stdout)
    state = data['source_status']['hackernews']['state']
    if state not in ('ok', 'no-results'):
        raise RuntimeError('incomplete source')
    for post in data['items_by_source']['hackernews']:
        item = str(post['item_id'])
        date = post['published_at']
        if re.fullmatch('[0-9]{1,14}', item) and in_range(date):
            yield date, f'https://news.ycombinator.com/item?id={item}'


def commits():
    url = f'https://api.github.com/repos/{REPO}/commits?since={START}T00:00:00Z&per_page=20'
    try:
        changes = [(item['sha'], item['commit']['committer']['date'][:10])
                   for item in json.loads(retrieve(url, 5_000_000))]
    except HTTPError as err:
        print('GitHub API', err.code, '· Atom')
        xml = retrieve(f'https://github.com/{REPO}/commits/main.atom', 2_000_000)
        changes = [(entry.findtext('{*}id').split('/')[-1], entry.findtext('{*}updated')[:10])
                   for entry in ET.fromstring(xml).findall('{*}entry')]
        if not changes:
            raise ValueError('missing commit feed')
    for sha, date in changes:
        if re.fullmatch('[0-9a-f]{40}', sha) and in_range(date):
            yield date, f'https://github.com/{REPO}/commit/{sha}'


def main():
    if sys.version_info < (3, 12):
        raise SystemExit('Python 3.12+ required')
    rows = {}
    failed = []
    def collect(label, iterator, cap):
        try:
            candidates = list(iterator)
            for date, url in candidates[:cap]:
                rows.setdefault(url, {'source': label, 'date': date, 'url': url})
            print(label, len(candidates))
        except Exception as error:
            failed.append(label)
            print('::warning::', label, type(error).__name__)
    collect(REPO, commits(), 6)
    os.environ.pop('GH_READ_TOKEN', None)
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        engine = prepare(folder)
        for topic in ('coding agents', 'agent skills'):
            collect('HN '+topic, community(engine, folder, topic), 6)
    report = {'from': str(START), 'to': str(TODAY), 'failed': failed,
              'candidates': list(rows.values())}
    Path('reports').mkdir(exist_ok=True)
    Path('reports/radar.json').write_text(json.dumps(report, indent=2)+'\n')
    # Only emit validated identifiers and dates, never untrusted social text.
    print(json.dumps(report))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as summary:
            print('## Review only · Para revisar · 待核查', START, '→', TODAY, file=summary)
            for row in rows.values():
                print(f"- {row['date']} [{row['source']}]({row['url']})", file=summary)
            for label in failed:
                print('- Unavailable · Sin cobertura · 不可用 —', label, file=summary)
    if failed:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
