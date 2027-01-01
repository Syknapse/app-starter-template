---
name: setup
description: Sets up this app for its owner, once - their name for it, colour and Google account, the free Firebase project, and the first deploy - until the app is live on their phone. For an owner who is not a developer. Run with /setup.
disable-model-invocation: true
---

# setup

Take the owner from a fresh copy of this template to their own app, live on their phone, in about 15 minutes. They
aren't a developer: follow "Talking with the owner" in `CLAUDE.md` throughout. They answer a few questions and do two
things by hand (paste one command into Google Cloud Shell, and paste its result back to you). You do everything else.

## Before anything

1. Check "Where this runs" in `CLAUDE.md`. If this isn't a cloud session, stop there.
1. If `app.config.json` already has `firebase` filled in, setup is done: say so, check the site answers at
   `https://<projectId>.web.app`, and suggest `/plan`. Stop.
1. Start `npm ci` in the background, and carry on while it runs.
1. Note the repository's `private`, `id` and `owner.id` from `gh api repos/{owner}/{repo}`. If it's public, tell the
   owner their email would be visible in it (their data never is), and recommend making it private: Settings →
   General → Danger Zone → Change visibility. Carry on either way.

Use `gh api` (GitHub's REST API) for pull requests and checks: GraphQL commands such as `gh pr create` or
`gh pr merge` are refused in cloud sessions.

## 1. Welcome and questions

In a few lines: you'll set up their own private app; only their Google account will get in; it's free, with no bill
possible; it takes about 15 minutes. Then ask, one at a time, each with a suggestion:

1. **Their first name**, so you know what to call them.
1. **The app's name.** Short; it shows under the icon on their phone. A working name is fine: it can change later.
1. **A colour**, from these (good contrast with white text): blue `#2f6690`, teal `#1f7a6d`, green `#3f7d3a`, purple
   `#6a4c93`, plum `#8e3b6e`, red `#b23a48`, orange `#b85c1e`, slate `#44546a`. Or their own, if it's dark enough for
   white text on it.
1. **The Google account they'll sign in with:** a Gmail address, or a work or school Google account. It must be the
   one they'll use on their phone: only it will get in.
1. **Where they live, roughly:** Europe, the Americas, or Asia and Oceania. The database sits there (`eur3`, `nam5`,
   `asia-southeast1`) and can't move later.

## 2. Make it theirs

On a branch `setup`, once `npm ci` has finished:

1. `app.config.json`: `name`, `colour`, and `ownerEmail` in lowercase.
1. `firestore.rules`: the same email in `ownerEmail()`.
1. `package.json`: `name` as a lowercase slug of the app's name.
1. `CLAUDE.md`: their first name in place of `{{first name}}`.
1. `npm run icons`, then look at `public/icons/icon-192.png`.
1. `npm test` and `npm run typecheck`. Commit, but don't open the pull request yet.

## 3. The Google side

1. **Project ID:** a lowercase slug of the name (letters, digits, hyphens; starting with a letter; at most 20
   characters), a hyphen, and 6 random lowercase letters and digits. For example `plant-diary-k3x9q2`.
1. **The command:** run `node setup/command.mjs` with the values, each written `--flag='value'` (with `=`, so a name
   starting with `-` works too, and single quotes, any `'` written as `'\''`):

   ```bash
   node setup/command.mjs --project='PROJECT_ID' --name='APP NAME' --region='REGION' --repo='OWNER/REPO' --repo-id='REPO_ID' --owner-id='OWNER_ID'
   ```

   It prints one line, the command for Cloud Shell, with the setup script packed inside and every value quoted.

1. **Give the owner these steps**, exactly:
   1. Open <https://console.firebase.google.com> and sign in with **the Google account they gave you**. If it asks
      them to accept terms, accept. There's nothing else to do there.
   1. Open <https://shell.cloud.google.com/?show=terminal>, with the same account. If Google asks to accept terms or
      to authorise Cloud Shell, allow it.
   1. Paste the command into the black window (right-click → Paste, or Ctrl+V) and press Enter. Give them the
      command in a code block of its own, so they can copy it with one click.
   1. Wait a few minutes until it says "Done". Then select the line under it with the mouse, right-click → Copy
      (Ctrl+C doesn't copy there), and paste it here.
1. **If it stopped with an error,** read what they pasted. The command is safe to run again: most errors are a
   permission that hadn't reached everywhere yet. Common causes:
   - Firebase's terms aren't accepted: step 1 above, then run it again.
   - The project ID is taken: choose another suffix and give a new command.
   - Too many projects on the account: they delete one they don't use at
     <https://console.cloud.google.com/cloud-resource-manager>, or ask Google for more.

## 4. Connect and publish

1. Check the pasted line: `setup: "done"`, a `projectId` matching yours, a numeric `projectNumber`, `apiKey` and
   `appId`. These aren't secrets: every Firebase web app ships them to the browser, and the security rules are the
   lock. Put them in `app.config.json` under `firebase` as `projectId`, `projectNumber`, `apiKey` and `appId`.
1. Compare `account` with the owner's email, ignoring capitals. If they differ, the project belongs to another of
   their Google accounts, and they couldn't open its console pages. Explain, and ask whether to keep it or to run a
   new command signed in to the right account (in Cloud Shell, their picture at the top right → switch account),
   with a new project ID.
1. If `signIn` is `manual`, give them two steps before going on:
   1. <https://console.firebase.google.com/project/PROJECT_ID/authentication/providers>: Get started if asked, then
      Google → Enable → choose their email as the support email → Save.
   1. <https://console.firebase.google.com/project/PROJECT_ID/authentication/settings>: under Authorized domains,
      delete `localhost`.
1. Fill `{{project ID}}` in `docs/production.md`. Commit, push, open the pull request "Set up APP NAME", wait for CI,
   and merge it (squash). The owner asked for setup, so it needs no further approval, even though it sets the owner
   in the rules. Merging publishes the app.
1. Wait for the Deploy workflow's run on `main` to finish. If it fails, read the log, and see "When something breaks"
   in `docs/production.md`.

## 5. On their phone

Give them the steps:

1. Open `https://PROJECT_ID.web.app` on their phone and tap "Continue with Google", with the account they gave you.
1. Install it:
   - **iPhone (Safari):** the Share button → "Add to Home Screen" → Add.
   - **Android (Chrome):** the ⋮ menu → "Add to Home screen" or "Install app".
1. Open it from the home screen, and write a test note.

Ask them to tell you when it works, or what they see if it doesn't:

- **"isn't allowed":** a different Google account. Sign out and choose the one they gave you.
- **Sign-in fails:** check the two Firebase pages in step 4.3.
- **The old "My App" icon:** the phone kept the first version. Remove it from the home screen and add it again.

## 6. What next

Tell them, briefly:

- The app is theirs: private, free, and works without signal.
- The notes are only an example. `/plan` plans their real app with them, one question at a time, and `/build` builds
  it. Each change goes live a few minutes after it's built, and the app updates itself the next time they open it.
- Back up from the menu now and then: the free plan has no automatic backups.
