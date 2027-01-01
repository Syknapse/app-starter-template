# Decisions

Each decision with its reason. Newest at the bottom. A changed decision is edited in place, saying what it replaced.

## The foundation (the template)

Decided before the owner's copy was made, so setup needs no technical choices:

- **Stack:** React, TypeScript and Vite for the app; Firebase for sign-in (Google), the database (Firestore) and
  hosting. One well-supported set of tools that Claude knows well.
- **Free, with no bill possible:** Firebase's Spark plan, with no billing account. A limit is reached and things
  pause; nothing is ever charged. Spark's daily limits (reads, writes, storage) are far above what one person uses.
  Photos and files (Firebase Storage), email, and code running on a server need a paid plan.
- **One owner, by Google email:** the security rules let in only the owner's verified Google account, named in
  `app.config.json` and `firestore.rules`.
- **Private by design:** agents never touch real data; they work against the emulators with made-up data. No
  analytics or third-party requests.
- **Offline:** every device the owner signs in on keeps a copy of their data, so the app works without signal. Signing
  out removes it, unless the app is still open in another window.
- **Deletes:** a delete removes the item; Undo puts it back for a few seconds after.
- **Deploy with no keys:** a merge to `main` deploys, through a GitHub workflow that Google trusts by its identity
  (Workload Identity Federation). No key exists to leak.
- **Updates switch in by themselves** when the app opens or comes back with nothing open, so nothing in progress is
  interrupted.
- **No version numbers to keep:** the app knows a new build by its files; the menu shows the date it was built.
- **No dependency upgrades by default:** the locked versions keep working, and nothing from the development tools
  ships in the app. An upgrade is a step of its own when a feature needs it.
