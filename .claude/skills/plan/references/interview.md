# The first plan

The owner is turning the template's example into their own app. The technical choices are already made (see
`docs/decisions.md`): this interview is about what the app does. Adapt the order; follow the owner when a topic comes up
early. Each answer is recorded before the next question.

## Topic order

1. **What it's for.** Fill "What it is" in `docs/overview.md`, and the app's `description` in `app.config.json`. Only
   the owner signs in; if they want to share with someone, explain that's a bigger change for later, and put it under
   "Later" in `docs/features.md`.
1. **A day with the app.** Ask them to describe how they'd use it, start to finish. It surfaces the screens and the
   data without technical words.
1. **The things it keeps.** The kinds of thing (a plant, a workout, a recipe) and what each one has (a name, a date, a
   photo). One question per hard case: dates that are only a month, things that repeat, things linked together.
1. **Scope.** The first version is the smallest one they would start using: complete for what it does (add, see,
   change, delete), and live on their phone. Everything else goes under "Later" in `docs/features.md`, so nothing is
   lost and nothing creeps in.
1. **The look.** Show it (see Prototypes): the layout, then colours beyond the accent, fonts, icons.
1. **Limits of the free plan**, only when a wish touches them: photos and files need Firebase Storage, which needs a
   paid plan with a billing account; email, reminders at a set time, and code running on a server need more than
   Spark. Say so plainly, with what it would cost, and offer a free alternative (small images in the database,
   reminders shown when the app opens).

## Asking well

- One question per message, in plain words, with two or three options and your recommendation.
- When they answer several things at once, record them all, then ask the next open question.
- When an answer changes an earlier decision, edit that decision in place and say what it replaced.
- Keep "Next to discuss" in `docs/plan.md` up to date, so a conversation can end at any point and resume.

## Prototypes

- For anything they need to see, build a clickable prototype page with varied made-up data that hits the edge cases
  (long names, empty lists, missing values), and ask "what do you like, what would you change?".
- Show it as screenshots from `node scripts/look.mjs`, sent to them in the chat.
- Record what they decide in `docs/decisions.md`.
