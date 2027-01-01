# Production

The app runs on Firebase's free Spark plan. Project: {{project ID, filled in by /setup}}, at
`https://{{project ID}}.web.app`. Only use the `web.app` address: sign-in doesn't work at `firebaseapp.com`.

## How a change goes live

A merge to `main` runs CI. When CI passes, the Deploy workflow (`.github/workflows/deploy.yml`):

1. builds with `npm run build:deploy`, the only build that talks to the real project (from `app.config.json`);
1. publishes the app to Hosting and `firestore.rules` to the database.

The app downloads the new version in the background, and switches to it the next time it opens with nothing open, or
at once from the menu's Update button.

## The deploy credential

No key exists. Google lets in only the Deploy workflow of this repository, run from `main` after CI, as the account
`github-deploy`. That account can publish the app and the security rules, and reads no data directly. Whoever holds it
could still publish open rules or code that reads everything once the owner signs in, which is why Google trusts only
that one workflow. It was created by `setup/google-cloud.sh`.

## What Hosting sends

`firebase.json` sets the headers: a content security policy (the app's own files, Firestore and Firebase sign-in
only), HSTS, `nosniff`, no referrer, a permissions policy, and `noindex` so search engines don't list the app. The
service worker keeps the page with its headers, so its version includes them: a header change still reaches installed
apps. The browser tests run the app under the same policy.

## When something breaks

- **A deploy failed:** read the Deploy run's log in the repository's Actions tab. A failure at the Google sign-in
  step means the deploy credential or the project settings changed: run the setup command again (`/setup` makes
  it with `node setup/command.mjs`), which checks each part and brings the GitHub connection up to date, after a repository rename too.
- **Sign-in fails on the live app:** check the Firebase console → Authentication → Sign-in method (Google on) and
  Settings → Authorized domains (`{{project ID}}.web.app`).
- **A limit was reached:** the Firebase console → Usage shows which. Spark pauses until the next day; nothing is
  charged.

## Backups

The app's Back up saves everything as a file. Spark has no automatic backups, so the owner keeps their own.
