// What the Deploy workflow reads from app.config.json.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

const script = resolve('setup/deploy-target.mjs')

function run(firebase: unknown) {
  const dir = mkdtempSync(join(tmpdir(), 'deploy-target-'))
  writeFileSync(join(dir, 'app.config.json'), JSON.stringify({ firebase }))
  return execFileSync('node', [script], { cwd: dir, encoding: 'utf8', stdio: 'pipe' })
}

it('prints nothing before setup, so nothing deploys', () => {
  expect(run(null)).toBe('')
})

it('prints the project once set up', () => {
  expect(run({ projectId: 'my-app-x7k2q9', projectNumber: '123456789' })).toBe(
    'project=my-app-x7k2q9\nnumber=123456789\n',
  )
})

it('refuses values that could change the workflow’s commands', () => {
  expect(() => run({ projectId: 'x\nevil=1', projectNumber: '1' })).toThrow()
  expect(() => run({ projectId: 'my-app-x7k2q9', projectNumber: '1; rm' })).toThrow()
})
