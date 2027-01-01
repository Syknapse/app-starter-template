# Planning the next round

After a release, the owner uses the app, and planning starts again from what they found. There are three kinds of
round. Each ends the same way: see "End of any round".

## Feedback round

1. The owner writes down everything they noticed, in any order. Take it as a file or a message.
1. Turn it into `docs/feedback-<version>.md` on a branch: grouped by area, rewritten for clarity where needed, each
   item with an empty "Decision" line.
1. Decide the obvious items straight away and fill in their decisions. Say which ones you decided.
1. Go through the rest one at a time: discuss, decide, record, and give it a version (this round, a later version,
   future.md or ideas.md).
1. When an item needs a design, build a prototype round (see [interview.md](interview.md)) and decide with it in front
   of you.

## Triage of the next features

1. Give a short refresher: each candidate in a line or two, with what was already decided about it and your
   recommendation.
1. The owner answers each, in any form. Record every answer.
1. Every idea gets a home: this round, `docs/future.md` (with "To decide" for undecided ones), or `docs/ideas.md`
   ("Maybe one day", or "Considered and rejected" with the reason).
1. An unknown that needs research before a decision becomes a spike issue: explore the options, then recommend one.
   Keep it out of the round, so it doesn't block the rest.
1. Each feature of the round is one minor version.

## Code review round

For after a few rounds, when the owner asks whether the code is still in good shape. Explain the findings in terms of
what they mean for the app (slower changes, a risk of bugs), not the code itself.

1. Review the whole repository: structure, patterns, duplication, anything that makes the next change harder.
1. Report the findings ranked by impact. Keep the list short and drop the minor ones. If the code is already in good
   shape, say so: don't invent refactoring.
1. Recommend what to do. The owner picks. Each piece becomes a step with an issue, built like any round.
1. Conventions that come out of it (code layout, file size, imports, styles) go into `CLAUDE.md`, so every later
   change follows them.

## End of any round

- `docs/plan.md` has the round as a table of steps, with issues, versions and status.
- Each step has an issue with a "done when" list, in a milestone named after the round.
- Anything that loosens access rules or rewrites saved data is marked in its issue: the build stops for the owner
  before merging it.
- The owner's tasks are filed as issues.
- The docs changes are merged, then the owner runs `/build`.
