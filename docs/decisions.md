# Decisions

Each decision with its reason. Newest at the bottom. A changed decision is edited in place, saying what it replaced.

## The foundation (the template)

Decided before the owner's copy was made, so setup needs no technical choices:

- **Stack:** React, TypeScript and Vite for the app; Firebase for sign-in (Google), the database (Firestore) and
  hosting. One well-supported set of tools that Claude knows well.
- **Free, with no bill possible:** Firebase's Spark plan, with no billing account. A limit is reached and things
  pause; nothing is ever charged. Spark's daily limits (reads, writes, storage) are far above what one person uses.
- **One owner, by Google email:** the security rules let in only the owner's verified Google account, named in
  `app.config.json` and `firestore.rules`. No user ID to copy at setup.
- **Private by design:** agents never touch real data; they work against the emulators with made-up data. No
  analytics or third-party requests.
- **Offline only when installed:** the installed app keeps a copy of the data on the phone; a browser tab keeps
  nothing once closed, so a borrowed computer holds nothing.
- **Deletes:** a delete removes the item; Undo puts it back for a few seconds after.
- **Deploy with no keys:** a merge to `main` deploys, through a GitHub workflow that Google trusts by its identity
  (Workload Identity Federation). No key exists to leak.
- **Updates are never automatic:** the owner chooses when, from the menu, so nothing they're doing is interrupted.
