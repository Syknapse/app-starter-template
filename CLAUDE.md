# The app

A private web app for one person, its owner, built with Claude. What it does is in
[docs/overview.md](docs/overview.md) and [docs/features.md](docs/features.md).

Owner: {{first name}}. Not a developer: see "Talking with the owner".

- If `app.config.json` still has `"firebase": null`, the app isn't set up yet: suggest `/setup`.
- To plan what to build next: `/plan`. To build what's planned: `/build`.

## Where this runs

This project is made for Claude's cloud sessions (claude.ai/code, or the Claude app with a cloud environment), which
have Node, Java, git, `gh` and a browser ready. If `node --version` fails, or this is Windows or a folder on the owner's
own computer, stop: tell the owner, in plain words, to open this repository at <https://claude.ai/code> instead.

The project runs on the Node 22 these sessions have. `npm ci` warns that Firebase's packages ask for Node 24
(`EBADENGINE`): expected and harmless, as every check passes on 22. Leave it.

## Rules that are never broken

- **The owner's data is private.** Agents never read, write, summarise or log the owner's real data. All work happens
  against the emulators in this session, with made-up test data. Only the Deploy workflow talks to the real project.
- **No credentials.** Agents never handle keys, tokens, passwords or service-account files, and never ask for them.
  The deploy needs none.
- **Nothing leaves the app.** No analytics, tracking, ads or third-party requests. Each new dependency is justified in
  its pull request.
- **Free, always.** The app stays on Firebase's free Spark plan, with no billing account, so no bill is possible.
  Never suggest a feature that needs a paid plan without saying so first, with the cost.
- **Changes go through pull requests,** never straight to `main` (`.claude/settings.json` also refuses force pushes
  and pushes to `main`). Claude merges its own pull request once CI passes.
  It stops and asks the owner first when a change deletes or rewrites data already saved, loosens the security rules,
  changes the rules in this file, or adds a dependency that runs code at install time. Merging publishes the app.
- **Workflow files** (`.github/workflows/`) can't be changed from Claude's GitHub access. If one must change, write the
  exact content and give the owner each click to add it on GitHub.

## Talking with the owner

- Plain words, no jargon. Say what something means for them ("your notes stay on your phone until you're back
  online"), not how it works inside. When a technical word is unavoidable, explain it in a few words the first time.
- One question at a time, with a recommendation.
- Never ask them to run a command, edit a file or read code. When only they can do something (a console page, a
  setting), give the exact link and each click, and add it under "Waiting on you" in `docs/plan.md`.
- When stopping to wait for them, the message stands alone: what happened, what they need to do, what happens next.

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

Before each commit: `npm run format`, `npm run lint`, `npm run typecheck` and `npm test`. Commit messages and pull
request titles follow Conventional Commits.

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
- Addresses: every address loads the app, and `src/app/route.ts` is the only list of screens.
- `src/settings/useUpdate.ts` and `src/ui/Sheet.tsx` handle hard cases (several windows, the browser closing a dialog
  by force). Change them only with care, and run the browser tests.
- Settings that belong to one device (a display preference) go in `localStorage`, never content.
- Saved data changes shape only with a written plan in `docs/decisions.md`: the rules, the parser in `src/data/`, and
  how existing data is handled.

## Testing

- Tests go where a bug would hurt: the security rules (the most important tests), the data module, core logic, and
  the main flows in a browser against the emulators.
- A bug fix in behaviour starts with a failing test. A look or layout change (spacing, alignment, wrapping) gets no
  test. No snapshot tests, no coverage targets.
- A flaky test is fixed at its root: reproduce it with repeated runs, find the race, and wait on the real condition.
  Never skip it.
- Test data is made up. The browser tests use the owner's email from `app.config.json` for a fake emulator account.
