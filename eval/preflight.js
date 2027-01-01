import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync} from 'node:fs'
import {join} from 'node:path'
import {verifyReport} from './guard.js'

// A zero exit can precede either evaluation. Inspect only this run's output.
mkdirSync('reports', {recursive: true})
const cwd = mkdtempSync('reports/.doctor-')
try {
  execFileSync(process.execPath, [join(import.meta.dirname, 'run.js')], {cwd, stdio: 'inherit'})
  const suites = [
    ['doctor-synthetic-v1.json', 'reference.json'],
    ['doctor-transfer-v1.json', 'transfer-reference.json']
  ]
  for (const [file, reference] of suites) {
    const report = JSON.parse(readFileSync(join(cwd, 'reports', file), 'utf8'))
    verifyReport(report, JSON.parse(readFileSync(join(import.meta.dirname, reference), 'utf8')))
  }
  // Keep the existing artifact paths. Validate the pair before replacing either file.
  for (const [file] of suites) {
    renameSync(join(cwd, 'reports', file), join('reports', file))
  }
} finally {
  rmSync(cwd, {recursive: true, force: true})
}
