# Workflow

How each step is built, reviewed and merged. The commands and rules are in [CLAUDE.md](../CLAUDE.md).

## The cycle for each step

1. **Issue.** One issue per step, with a "done when" list. One pull request closes it.
1. **Branch** named after the issue.
1. **Build with tests as you go** (see Testing in CLAUDE.md). Read a file before editing it.
1. **Commit.** The pre-commit hook formats, lints, type checks and runs the unit tests. Conventional Commits.
1. **Draft pull request** with `Closes #n`. The version in `package.json` is bumped, and the step's row in
   [plan.md](plan.md) and any doc the change affects are updated in the same pull request.
1. **CI green.** Anything failing is fixed, never skipped. Wait on CI with a subscription or a watching command, never
   a sleep loop.
1. **Simplify:** reread the diff and remove anything more complex than it needs to be.
1. **Review.** A fresh reviewer that didn't write the code (the `adversarial-reviewer` agent) reads the change cold:
   what would break, leak data, or is more complex than it needs to be. Each finding is verified, then fixed, or
   answered with a short reason. At most three rounds. A very small change may skip it, with the reason in the pull
   request. A change to the security rules gets a security review too.
1. **Visual check** on changes with screens: every changed screen on a phone viewport (`node scripts/look.mjs`, or a
   browser test's screenshot), console clean, no outside requests. Look at each screenshot before merging.
1. **Reviews section** in the pull request: what was flagged, fixed, rejected and why.
1. **CI green on the final commit**, then mark the pull request ready.
1. **Merge** (squash), per the merge rule in [CLAUDE.md](../CLAUDE.md).
1. **After the merge:** wait for the Deploy run and check the release tag exists. Switch to `main`, pull, prune,
   delete the local branch, and go straight on to the next step.

## Within a round

- Work through every step of the round without stopping between them.
- Stop only when blocked, when something only the owner can do is needed, or before merging anything the merge rule
  says to ask about.
- Before starting a step, check what could block it and raise it early.
- At the end of each step: a short recap in plain words (what's new in the app, anything the owner should try), then
  go on.

## When stopping to wait for the owner

The owner may not have read anything since their last message, so the last message stands alone:

- What happened, in a sentence or two, in plain words.
- What they need to do: the exact link and each click. Never a command or a file to edit.
- What happens next, once it's done.
- The question or approval needed, last, on its own.

Owner to-dos also go into issues titled with their first name, so they survive between conversations.

## Claims

Figures in a pull request (speed, size, counts) come from a run. When a run disagrees with what was written, the
pull request is corrected.

## What only the owner can do

- **Workflow files** (`.github/workflows/`): Claude's GitHub access can't change them. Claude writes the exact
  content in the pull request and the owner adds it with GitHub's web editor, with step-by-step clicks.
- **Repository settings** on GitHub, and anything in the Firebase or Google Cloud consoles: Claude gives the exact
  link and each click.

## Definition of done

The issue's "done when" list is met, tests added where they belong, CI green, reviews handled, docs updated in the
same pull request. Then it is merged.
