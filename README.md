# App starter template

Your own private app, built with Claude, without needing to code.

This template gives you a working app to start from, set up the way a professional project would be. Only you can
sign in. It installs on your phone and works without signal. It runs on Google's free Firebase plan, with no way for a
bill to happen. Then Claude helps you turn it into the app you have in mind, one question at a time.

## What you need

- A **GitHub** account (free): where your app's code lives.
- **Claude**, on a plan that includes Claude Code, used at [claude.ai/code](https://claude.ai/code).
- A **Google** account: you sign in to your app with it, and the free Firebase project is created under it.

No installing anything, and no technical choices to make.

## How to start

1. **Make your copy.** At the top of this page: **Use this template** → **Create a new repository**. Give it a name,
   choose **Private**, and create it.
1. **Open it in Claude.** Go to [claude.ai/code](https://claude.ai/code), connect GitHub if asked, and start a
   session on your new repository.
1. **Type `/setup`.** Claude asks a few questions (your app's name, a colour, your Google account), then gives you one
   command to paste into Google Cloud Shell, in your browser. About 15 minutes later, your app is live and on your
   phone.
1. **Type `/plan`** to plan your real app with Claude, then **`/build`** to build it. Each change goes live a few
   minutes after Claude finishes it, and the Update button in the app's menu brings it to your phone.

The app starts as a simple notes app. That's only an example for Claude to build from: `/plan` replaces it with
yours.

## What's inside

For the curious, or for a developer helping you:

- React, TypeScript and Vite; Firebase Authentication (Google), Firestore and Hosting, on the free Spark plan.
- Security rules that let in only the owner's verified Google account, with tests.
- An installable app (PWA) that works offline when installed, with an update flow, an address per screen, and
  security headers.
- Unit, security rules and browser tests against the Firebase emulators; lint, format and a pre-commit hook; CI on
  every pull request; a deploy on every merge to `main`, with no stored keys (Workload Identity Federation);
  automatic release tags; Dependabot.
- `CLAUDE.md` and `docs/`: the rules and the process Claude follows, including never touching the owner's real data.
- Three Claude skills in `.claude/skills/`: `setup`, `plan` and `build`, plus a review agent.

## Privacy

Your data lives in your own Firebase project, under your Google account. Claude works only against a local copy with
made-up test data, never your real data, and never handles passwords or keys. The app sends nothing to anyone else:
no analytics, no tracking.

## Maintaining this template

`/setup` downloads `setup/google-cloud.sh` from this repository at the tag `setup-v1`, and runs it only if it matches
the copy in the person's own repository byte for byte. So any change to the script needs, in the same pull request, a
new tag name (`setup-v2`) in `.claude/skills/setup/SKILL.md`, and that tag created on the merged commit. Copies made
earlier keep working with the old tag.
