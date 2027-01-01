# A plan ready to build without the owner

`/build` runs without the owner in the loop, so the plan must leave nothing to guess. Check each point, and settle
what's missing with the owner before handing over.

- [ ] Every feature of the round is a testable statement in `docs/features.md`.
- [ ] The round is cut into small steps in `docs/plan.md`, each ending working and testable, each one version.
- [ ] The first step of the first plan replaces the example notes with the owner's first feature, keeping the
      patterns: data in `src/data/`, logic in `src/domain/`, rules with tests, screens with browser tests.
- [ ] Changes to the security rules are steps of their own, each with rules tests for who gets in and what is
      allowed.
- [ ] A step that changes the shape of data already saved says how existing data is handled, and is marked in its
      issue: the build stops for the owner before merging it.
- [ ] Nothing needs a paid plan, or the owner agreed to it knowing the cost.
- [ ] Each step has an issue with a "done when" list, in a milestone named after the round.
- [ ] Anything only the owner can do is an issue titled with their first name, saying which step it blocks.
- [ ] Nothing decided is only in the chat.
