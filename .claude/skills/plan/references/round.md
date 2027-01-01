# Planning the next round

After a round ships, the owner uses the app, and planning starts again from what they found.

1. **Gather.** Ask for everything they noticed and everything they'd like next, in any order, as a message or a file.
   Also offer the ideas under "Later" in `docs/features.md`.
1. **Decide the obvious.** Bugs and small fixes go straight into the round; say which.
1. **Go through the rest** one at a time: a line or two on each, what was already decided about it, and your
   recommendation. Each gets a home: this round, "Later", or "Decided against" with the reason. When one needs a
   design, show a prototype (see [interview.md](interview.md)).
1. **An unknown** that needs research before a decision (can the free plan do this?) becomes a first step of its own:
   find out, then recommend.
1. **The code's health,** when the owner asks, or after several rounds: review the whole repository for what makes
   the next change harder. Explain it by what it means for the app (slower changes, a risk of bugs), keep it short,
   and don't invent work if it's in good shape. What they pick becomes steps; conventions that come out of it go in
   `CLAUDE.md`.
1. **Plan** the round's steps in `docs/plan.md`, check it with [plan-ready.md](plan-ready.md), and merge the docs pull
   request. The owner runs `/build`.
