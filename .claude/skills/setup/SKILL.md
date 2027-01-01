---
name: setup
description: Sets up this app for its owner, once - their name for it, colour and Google account, the free Firebase project, and the first deploy - until the app is live on their phone. For an owner who is not a developer. Run with /setup.
disable-model-invocation: true
---

# setup

Take the owner from a fresh copy of this template to their own app, live on their phone, in about 15 minutes. They
aren't a developer: follow "Talking with the owner" in `CLAUDE.md` throughout. They make a few choices and do two
things by hand (paste one command into Google Cloud Shell, and paste its result back to you). You do everything else.

## Before anything

1. Read `CLAUDE.md` and `app.config.json`. If `firebase` is already filled in, setup is done: say so, check the site
   answers at `https://<projectId>.web.app`, and suggest `/plan`. Stop.
1. Check the repository with `gh api repos/{owner}/{repo}`: note `private`, `id` and `owner.id`. If it's public, tell
   the owner that their email would be visible in it (their data never is), and recommend making it private:
   Settings → General → Danger Zone → Change visibility. Carry on either way.
1. Check `.github/workflows/deploy.yml` and `ci.yml` exist. If not, stop: the copy is incomplete. Tell the owner to
   make a fresh copy with "Use this template".
1. Run `npm ci`. Setup works without Java, but if `java -version` fails, the rules tests run only in CI.
1. Use `gh api` (GitHub's REST API) for pull requests and checks: in Claude Code on the web, `gh` commands that use
   GraphQL (`gh pr create`, `gh pr checks`, `gh pr merge`) are refused.

## 1. Welcome

In a few lines, in plain words: you'll set up their own private app; only their Google account will get in; it's
free, with no bill possible; it takes about 15 minutes; they need their Google account at hand. Then ask the
questions, one at a time, each with a suggestion:

1. **Their first name**, for the notes you leave them ("Sam: …").
1. **The app's name.** Short; it shows under the icon on their phone. If they don't know yet, a working name is fine:
   it can change later.
1. **One line on what it's for.** Just for the description; the real planning comes after setup, with `/plan`.
1. **A colour**, from these (good contrast with white text): blue `#2f6690`, teal `#1f7a6d`, green `#3f7d3a`, purple
   `#6a4c93`, plum `#8e3b6e`, red `#b23a48`, orange `#b85c1e`, slate `#44546a`. Or their own, if it's dark enough for
   white text on it.
1. **The Google account they'll sign in with.** A Gmail address, or a work or school Google account. Say it must be
   the one they'll use on their phone, and that only it will get in.
1. **Where they live, roughly:** Europe, the Americas, or Asia and Oceania. The database sits there (`eur3`, `nam5`,
   `asia-southeast1`) and can't move later.

## 2. Make it theirs

On a branch `setup`:

1. `app.config.json`: `name`, `description`, `colour`, and `ownerEmail` in lowercase.
1. `firestore.rules`: the same email in `ownerEmail()`.
1. `package.json`: `name` as a lowercase slug of the app's name.
1. `CLAUDE.md`: their first name in place of `{{first name}}`.
1. `docs/overview.md`: the one line under "What it is".
1. `npm run icons`, then look at `public/icons/icon-192.png`.
1. Run `npm test`, `npm run typecheck`, and `npm run test:rules` if Java is there.

Commit, but don't open the pull request yet.

## 3. The Google side

1. **Project ID:** a lowercase slug of the name (letters, digits, hyphens; starting with a letter; at most 20
   characters), a hyphen, and 6 random lowercase letters and digits. For example `plant-diary-k3x9q2`.
1. **Check the script:** `sha256sum setup/google-cloud.sh`. The command downloads the template's copy, tagged
   `setup-v1`, and runs it only if it's byte for byte the one in this repository, which you can read.
1. **Give the owner these steps**, exactly:
   1. Open <https://shell.cloud.google.com/?show=terminal> and sign in with **the same Google account** they gave
      you. If Google asks to accept terms, accept. If it asks to authorise Cloud Shell, allow it.
   1. Paste this command into the black window and press Enter. Fill in the values, and quote the name safely for
      bash (single quotes, with any `'` written as `'\''`):

      ```bash
      curl -fsSLo setup.sh https://raw.githubusercontent.com/Syknapse/app-starter-template/setup-v1/setup/google-cloud.sh && echo "SHA256  setup.sh" | sha256sum -c --quiet && bash setup.sh --project PROJECT_ID --name 'APP NAME' --region REGION --repo OWNER/REPO --repo-id REPO_ID --owner-id OWNER_ID
      ```

   1. Wait a few minutes until it says "Done", then copy everything between the two lines of dashes, paste it here,
      and send it.
1. **If it stopped with an error,** read what it printed. It's safe to run again: most errors are a permission that
   hadn't reached everywhere yet. Common causes:
   - Firebase's terms aren't accepted: they open <https://console.firebase.google.com> once, accept, and run it
     again.
   - The project ID is taken: choose another suffix and give the command again.
   - Too many projects on the account: they delete one they don't use at
     <https://console.cloud.google.com/cloud-resource-manager>, or ask Google for more.
   - `sha256sum` says FAILED: the template's script no longer matches this copy. Never ask them to run a script whose
     hash doesn't match. Tell them plainly that the template changed, and that the simplest fix is a fresh copy of
     the template (their copy has nothing of theirs yet besides what you just set).

## 4. Connect and publish

1. Check the pasted result: `setup: "done"`, a `projectId` matching yours, a numeric `projectNumber`, `apiKey` and
   `appId`. Compare `account` with the owner's email, ignoring capitals. If they differ, the project belongs to
   another of their Google accounts: they couldn't open its console pages. Explain, and ask whether to keep it or to
   run the command again signed in to the right account (in Cloud Shell, their picture at the top right → switch
   account), with a new project ID. These aren't secrets: every Firebase web app ships them to the browser, and the security rules are the
   lock. Put them in `app.config.json` under `firebase` as `projectId`, `projectNumber`, `apiKey` and `appId`.
1. If `signIn` is `manual`, give them two steps before going on:
   1. <https://console.firebase.google.com/project/PROJECT_ID/authentication/providers>: Get started if asked, then
      Google → Enable → choose their email as the support email → Save.
   1. <https://console.firebase.google.com/project/PROJECT_ID/authentication/settings>: under Authorized domains,
      delete `localhost`.
1. Fill `{{project ID}}` in `docs/production.md`. Commit, push, and open the pull request "Set up APP NAME", not as a
   draft. Wait for CI, then merge it (squash). The owner asked for setup, so this pull request is the exception to
   the usual cycle: no issue, no review, no version bump, and no further approval, even though it sets the owner in
   the rules and the deploy settings. Say that merging publishes the app.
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
- **Sign-in fails:** check the two Firebase pages in step 4.2.
- **The old "My App" icon:** the phone kept the first version. Remove it from the home screen and add it again.

## 6. What next

Tell them, briefly:

- The app is theirs: private, free, and works without signal once installed.
- The notes are only an example. `/plan` plans their real app with them, one question at a time, and `/build`
  builds it. Each change goes live after a few minutes; the menu's Update button brings it to their phone.
- Back up from the menu now and then: the free plan has no automatic backups.
