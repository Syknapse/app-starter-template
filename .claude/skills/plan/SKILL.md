---
name: plan
description: Plans what to build in this app with its owner, one question at a time, in plain words, into the docs and a round of small steps that /build can carry out without them. The first time, it turns the example notes into the owner's own app; after that, it plans each next round from how the app is used. Run with /plan.
disable-model-invocation: true
argument-hint: '[first | next | resume]'
---

# plan

Plan with the owner until everything the build needs is written down: what the app does in `docs/features.md`, each
decision with its reason in `docs/decisions.md`, and a round of small steps in `docs/plan.md`. Then `/build` builds
it. The owner isn't a developer: follow "Talking with the owner" in `CLAUDE.md` throughout.

This skill decides how the conversation runs; the owner decides what the app is.

## The rules of the conversation

- **One question at a time.** Give the context, two or three options and your recommendation. Record the answer in
  the docs at once, then ask the next question. Split a big topic into small decisions.
- **Nothing decided lives only in the chat.** If the conversation ended now, the docs would hold every answer.
- **Decide now or park it.** Don't force an answer. A parked question goes under "Open questions" in `docs/plan.md`.
- **Keep it small and push back.** An app too complex to use won't be used. Say when an idea adds complexity, needs a
  paid plan, or comes in the wrong order, and what you'd do instead.
- **Explain before asking**, in everyday words, when a choice depends on something they don't know.
- **Show, don't describe.** Anything that depends on seeing it is settled with a prototype (see
  [references/interview.md](references/interview.md)).

## Start: find the mode

Check in this order:

1. "Where this runs" in `CLAUDE.md`, then the argument, if one was given.
1. `app.config.json` has `"firebase": null`: setup isn't done. Suggest `/setup` first, and stop.
1. `docs/plan.md` has no round yet: **first plan**, or **resume** if it lists questions under "Next to discuss".
1. The current round has steps not done: say so, and ask whether to build it (`/build`) or change the plan.
1. Every step of the current round is done: **next round**.

Read `CLAUDE.md` and all of `docs/` before the first question. Then say in two or three plain lines what you found and
what you propose, and start.

## First plan

1. **Brain dump.** Ask for everything they have in mind for the app, in any order, as long as they like. Sort it into
   the docs and show in a short list where each part went.
1. **Interview.** Work through the open questions one at a time, in the order in
   [references/interview.md](references/interview.md).
1. **Plan.** Cut the first version into steps and check the plan with
   [references/plan-ready.md](references/plan-ready.md).
1. **Hand over.** Commit the docs on a branch, open a pull request, and merge it once the owner is happy with the
   plan. Tell them the next step is `/build`, and roughly how many steps it is.

## Resume

Recap in a few plain lines what is decided and what is open, then continue with the first question under "Next to
discuss".

## Next round

After using the app for a while, the owner has things they noticed and things they want next. Follow
[references/round.md](references/round.md).

## Ending a conversation

Whenever it pauses, the docs are already up to date. Give a short recap: what was decided, what's still open, and the
next question.
