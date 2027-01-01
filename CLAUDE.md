# The app

A private web app for one person, its owner, built with Claude. What it does is in
[docs/overview.md](docs/overview.md); everything decided is in [docs/](docs/README.md).

Owner: {{first name}}. Not a developer: see "Talking with the owner".

If `app.config.json` still has `"firebase": null`, the app isn't set up yet: suggest `/setup`.
To plan what to build next: `/plan`. To build a planned round: `/build`.

## Rules that are never broken

- **The owner's data is private.** Agents never read, write, summarise or log the owner's real data. All work
  happens against the emulators on this machine, with made-up test data. Only the Deploy workflow talks to the real
  project.
- **No credentials.** Agents never handle keys, tokens, passwords or service-account files, and never ask for them.
  The deploy needs none (docs/production.md).
- **Nothing leaves the app.** No analytics, tracking, ads or third-party requests. Each new dependency is justified in
  its pull request.
- **Free, always.** The app stays on Firebase's free Spark plan, with no billing account, so no bill is possible.
  Never suggest a feature that needs a paid plan without saying so first, with the cost.
- **Never push to `main`.** Changes go through pull requests, squash-merged with CI green and every review finding
  handled.
- **Merging.** Claude merges its own ready pull request without waiting. It stops and asks the owner before merging
  anything that deletes or rewrites data already saved, loosens the security rules, changes the rules in this file or
  the merge and review rules in docs/workflow.md, changes CI or deploy configuration, or adds a dependency that runs
  code at install time. Merging to `main` publishes the app: the owner sees the change on their phone after updating.
- Anything only the owner can do goes into an issue titled "{{first name}}: …".

## Talking with the owner

- Plain words, no jargon. Say what something means for them ("your notes stay on your phone until you're back
  online"), not how it works inside. When a technical word is unavoidable, explain it in a few words the first time.
- One question at a time, with a recommendation.
- Never ask them to run a command, edit a file or read code. When only they can do something (a console page, a
  setting), give the exact link and each click.
- When stopping to wait for them, the message stands alone: what happened, what they need to do, what happens next.

## Working here

- How each step is built, reviewed and merged: [docs/workflow.md](docs/workflow.md).
- Commit messages and pull request titles follow Conventional Commits. Pull requests open as drafts.
- Each pull request bumps the version in `package.json` (minor for a feature, patch for a fix); the deploy tags
  each release.
- After a merge: switch to `main`, pull, prune, and delete the local branch.

## Commands

| What                               | Command                                               |
| ---------------------------------- | ----------------------------------------------------- |
| Install                            | `npm ci`                                              |
| Run locally, with the emulators    | `npm run dev`                                         |
| Unit tests                         | `npm test`                                            |
| Security rules tests (emulator)    | `npm run test:rules`                                  |
| Browser tests (phone, emulators)   | `npm run test:e2e`                                    |
| Everything CI runs                 | `npm run check`                                       |
| Type check, lint, format           | `npm run typecheck`, `npm run lint`, `npm run format` |
| Look at a page on a phone          | `node scripts/look.mjs [url] [file]`                  |
| App icons from the name and colour | `npm run icons`                                       |

The emulators need Java. The pre-commit hook formats and lints changed files, type checks and runs the unit tests.

## Code layout

- `src/domain/`: pure logic, no Firebase and no screens. Tested with unit tests.
- `src/data/`: the only code that touches Firestore. Screens call it, never Firestore directly.
- One folder per feature (`src/notes/`), `src/app/` for the shell (sign-in, home, addresses), `src/settings/` for the
  menu, `src/ui/` for shared pieces.
- Imports from another folder use `@/` (lint refuses `../../`).
- One stylesheet per component, beside it, with class names starting with the component's name (`.note-list-item`),
  so two components never clash.
- Small files with one job. A comment at the top of each says what it's for.
- `app.config.json` holds the name, description, colour, owner and Firebase project. The security rules name the owner
  too; a test checks they match.
- Addresses: `src/app/route.ts`, the rewrites in `firebase.json` and `APP_PATH` in `pwa/sw.js` must match. Change
  them together.
- `src/settings/useUpdate.ts` and `src/ui/Sheet.tsx` handle hard cases (several windows, the browser closing a
  dialog by force) and are covered by tests. Change them only with care, and run the browser tests.
- Settings that belong to one device (a display preference) go in `localStorage`, never content.
- Saved data changes shape only with a written plan in docs/decisions.md: the rules, the parser in `src/data/`, and
  how existing data is handled.

## Testing

- Tests go where a bug would hurt: the security rules (the most important tests), the data module, core logic, and
  the main flows in a browser against the emulators.
- A bug fix in behaviour starts with a failing test, and a new test is checked by breaking the code and seeing it fail.
- A look or layout fix (spacing, alignment, wrapping) gets no test. No snapshot tests, no coverage targets.
- A flaky test is fixed at its root: reproduce it with repeated runs, find the race, and wait on the real condition.
  Never skip it. A re-run may unblock a deploy once; the root fix follows straight after.
- Test data is made up. The browser tests use the owner's email from `app.config.json` for a fake emulator account.
