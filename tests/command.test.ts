import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const script = readFileSync('setup/google-cloud.sh')
const values = {
  project: 'plant-diary-k3x9q2',
  name: `Mum's "plants" & $HOME`,
  region: 'eur3',
  repo: 'someone/plant-diary',
  'repo-id': '123',
  'owner-id': '456',
}

// Runs setup/command.mjs as /setup does.
function command(given: Record<string, string>): string {
  const flags = Object.entries(given).flatMap(([flag, value]) => [`--${flag}`, value])
  return execFileSync('node', ['setup/command.mjs', ...flags], {
    encoding: 'utf8',
    stdio: 'pipe',
  }).trimEnd()
}

describe('the Cloud Shell command', () => {
  it('unpacks the setup script byte for byte', () => {
    const dir = mkdtempSync(join(tmpdir(), 'setup-'))
    const unpack = command(values).split(' && ')[0]!
    execFileSync('bash', ['-c', unpack], { cwd: dir })
    expect(readFileSync(join(dir, 'setup.sh')).equals(script)).toBe(true)
  })

  it('passes every value to the script exactly, whatever it contains', () => {
    const args = command(values).split(' && bash setup.sh ')[1]!
    const out = execFileSync('bash', ['-c', `printf '%s\\n' ${args}`], { encoding: 'utf8' })
    expect(out.trimEnd().split('\n')).toEqual(
      Object.entries(values).flatMap(([flag, value]) => [`--${flag}`, value]),
    )
  })

  it('refuses a missing value', () => {
    expect(() => command({ ...values, region: '' })).toThrow(/Missing --region/)
  })
})
