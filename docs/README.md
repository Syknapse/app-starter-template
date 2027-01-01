# Docs

Everything decided about the app is written here, in small docs with one job each. Nothing decided lives only
in a chat.

| Doc                            | Its job                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| [overview.md](overview.md)     | What it is, who it is for, what matters most, and the version names              |
| [features.md](features.md)     | What each version does, as testable statements, grouped by part of the app       |
| [decisions.md](decisions.md)   | Each decision with its reason, newest at the bottom                              |
| [questions.md](questions.md)   | Open questions: next to discuss, and later                                       |
| [plan.md](plan.md)             | The build steps of the current round, with their issues and status               |
| [production.md](production.md) | Where the app runs, how a change goes live, and what to do when something breaks |
| [workflow.md](workflow.md)     | How each step is built, reviewed and merged                                      |
| [future.md](future.md)         | Ideas for a later version, some still to decide                                  |
| [ideas.md](ideas.md)           | Maybe one day, and considered and rejected                                       |

Added when a topic needs it: `design.md` (look and feel) and `background/` (material the owner shared, read once).

## How the docs are kept

- An answer is recorded where it belongs as soon as it is given.
- An answered question moves to decisions.md and leaves questions.md.
- Every idea has a home: a version in features.md, future.md, or ideas.md. Nothing is dropped, and nothing creeps into
  a version unplanned.
- Inspiration material is labelled as inspiration: it neither answers nor opens questions.
- Docs change in the same pull request as the code they describe.
