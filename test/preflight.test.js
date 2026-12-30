import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {evaluate} from '../eval/doctor.js'

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'doctor-check-'))
  t.after(() => rmSync(cwd, {recursive: true, force: true}))
  for (const path of ['package.json', '.codex/preflight.sh', 'eval', 'public/doctor.js']) {
    cpSync(path, join(cwd, path), {recursive: true})
  }
  return cwd
}

function run(cwd) {
  return spawnSync('sh', ['.codex/preflight.sh'], {
    cwd, encoding: 'utf8', env: {PATH: process.env.PATH}
  })
}

const reports = [evaluate(), evaluate(undefined, true)]
test('Preflight produces both current Doctor reports from a clean checkout', t => {
  const cwd = fixture(t)
  const result = run(cwd)
  assert.equal(result.status, 0, result.stderr)
  for (const report of reports) {
    const path = join(cwd, 'reports', report.dataset + '.json')
    assert.deepEqual(JSON.parse(readFileSync(path, 'utf8')), report)
  }
})

const writer = `
  import {mkdirSync, writeFileSync} from 'node:fs'
  import {evaluate} from './doctor.js'
  mkdirSync('reports', {recursive: true})
  function save(report) {
    writeFileSync('reports/' + report.dataset + '.json', JSON.stringify(report))
  }
`
const development = writer + 'save(evaluate())\n'
const transfer = 'save(evaluate(undefined, true))\n'
for (const [name, source] of [
  ['empty evaluator', ''],
  ['early exit', 'process.exit(0)'],
  ['unrelated tests', "import test from 'node:test'; for(let i=0;i<4;i++) test('other '+i,()=>{})"],
  ['missing transfer suite', development],
  ['missing development suite', writer + transfer],
  ['missing language groups', development + 'save({...evaluate(undefined, true), byLanguage: {}})'],
  ['evaluator failure after both writes', development + transfer + 'process.exit(1)']
]) {
  test('Preflight rejects ' + name + ' even with cached reports', t => {
    const cwd = fixture(t)
    mkdirSync(join(cwd, 'reports'))
    for (const report of reports) {
      writeFileSync(join(cwd, 'reports', report.dataset + '.json'), JSON.stringify(report))
    }
    writeFileSync(join(cwd, 'eval/run.js'), source)
    const result = run(cwd)
    assert.ifError(result.error)
    assert.equal(result.signal, null)
    assert.notEqual(result.status, 0, result.stdout)
    for (const report of reports) {
      const path = join(cwd, 'reports', report.dataset + '.json')
      assert.equal(readFileSync(path, 'utf8'), JSON.stringify(report))
    }
  })
}
