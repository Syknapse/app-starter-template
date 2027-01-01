// Prints the one command the owner pastes into Google Cloud Shell. The setup script
// (setup/google-cloud.sh, from this repository) travels inside it, compressed, so Cloud
// Shell needs nothing else: no download, nothing to trust but this repository.
//   node setup/command.mjs --project ID --name 'App name' --region eur3 \
//     --repo owner/name --repo-id N --owner-id N
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const FLAGS = ['project', 'name', 'region', 'repo', 'repo-id', 'owner-id']

/** Quotes a value for bash: single quotes, with any ' written as '\''. */
export const quote = (value) => `'${value.replaceAll("'", `'\\''`)}'`

export function command(script, values) {
  for (const flag of FLAGS) if (!values[flag]) throw new Error(`Missing --${flag}`)
  const packed = gzipSync(script, { level: 9 }).toString('base64')
  const args = FLAGS.map((flag) => `--${flag} ${quote(values[flag])}`).join(' ')
  return `echo ${packed} | base64 -d | gunzip > setup.sh && bash setup.sh ${args}`
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({
    options: Object.fromEntries(FLAGS.map((flag) => [flag, { type: 'string' }])),
  })
  const script = readFileSync(new URL('./google-cloud.sh', import.meta.url))
  console.log(command(script, values))
}
