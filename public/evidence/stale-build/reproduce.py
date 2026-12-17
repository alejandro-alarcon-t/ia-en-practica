"""Reproduce the canonical-link experiment from the Agent Drills repository.
Run with Python 3.12+, Node 24, npm and Git. Only edits a temporary archive.
"""
import hashlib, io, json, os, re, subprocess, sys, tarfile, tempfile
from pathlib import Path

REV = '0576755283d1bb3a07026b2a350c141ecbb39e48220bac8bdd871daafd7524e0'
repo = Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
archive = subprocess.check_output(['git', 'archive', '--format=tar', REV], cwd=repo)
env = dict(PATH=os.environ['PATH'], HOME='', CI='true', LANG='C.UTF-8',
           npm_config_update_notifier='false', npm_config_offline='true', NO_COLOR='1')
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    env['HOME'] = str(root)
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        tar.extractall(root, filter='data')
    source = root / 'scripts/build.js'
    original = source.read_text()
    tag = '<link rel="canonical" href="${canonical}">'
    assert original.count(tag)==1
    log = []
    def run(label, args, expected):
        p = subprocess.run(['npm', *args], cwd=root, env=env, text=True,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=90)
        html = (root / 'dist/es/drills/agent-instructions/index.html').read_bytes()
        stats = {k:int(v) for k,v in re.findall(r'(?m)^.*?\b(tests|pass|fail) (\d+)\s*$', p.stdout)}
        entry = dict(phase=label,command='npm '+' '.join(args),exitCode=p.returncode,
                     checks=stats,canonical=b'rel="canonical"' in html,
                     htmlSHA256=hashlib.sha256(html).hexdigest(),
                     generatorSHA256=hashlib.sha256(source.read_bytes()).hexdigest())
        if p.returncode:
            entry['failedAssertion'] = [s.strip() for s in p.stdout.splitlines() if 'Discovery excludes' in s][:1]
        if (p.returncode,stats.get('pass'),stats.get('fail'),entry['canonical'])!=expected:
            print(p.stdout,file=sys.stderr)
            raise RuntimeError(entry)
        log.append(entry)
    run('baseline',['run','check'],(0,20,0,True))
    source.write_text(original.replace(tag,''))
    run('changed-source-stale-output',['test'],(0,20,0,True))
    run('changed-source-rebuilt',['run','check'],(1,19,1,False))
    source.write_text(original)
    run('restored',['run','check'],(0,20,0,True))
    assert log[0]['htmlSHA256']==log[1]['htmlSHA256']==log[3]['htmlSHA256']!=log[2]['htmlSHA256']
    assert log[1]['generatorSHA256']==log[2]['generatorSHA256']!=log[0]['generatorSHA256']
    assert any('Discovery excludes' in s for s in log[2]['failedAssertion'])
    print(json.dumps(dict(commit=REV, node=subprocess.check_output(['node','-v'],text=True).strip(),
                         sample='/es/drills/agent-instructions/',runs=log),indent=2,ensure_ascii=False))
