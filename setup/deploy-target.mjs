// Prints the Firebase project to deploy to, for the Deploy workflow, from
// app.config.json: nothing at all until setup has filled it in.
//   node setup/deploy-target.mjs >> "$GITHUB_OUTPUT"
import { readFileSync } from 'node:fs'

const { firebase } = JSON.parse(readFileSync('app.config.json', 'utf8'))
if (firebase) {
  // Checked, since they go into the workflow's commands.
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(firebase.projectId ?? ''))
    throw new Error('app.config.json: firebase.projectId is not a project ID')
  if (!/^[0-9]{1,20}$/.test(firebase.projectNumber ?? ''))
    throw new Error('app.config.json: firebase.projectNumber is not a project number')
  console.log(`project=${firebase.projectId}\nnumber=${firebase.projectNumber}`)
} else {
  console.error('No Firebase project in app.config.json yet: nothing to deploy.')
}
