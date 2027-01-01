# App starter template

Your own private app, built with Claude, without needing to code.

This template gives you a working app to start from, set up the way a professional project would be. Only you can
sign in. It installs on your phone and works without signal. It runs on Google's free Firebase plan, with no way for a
bill to happen. Then Claude helps you turn it into the app you have in mind, one question at a time.

## What you need

- A **GitHub** account (free): where your app's code lives.
- **Claude**, on a plan that includes Claude Code.
- A **Google** account: you sign in to your app with it, and the free Firebase project is created under it.

Nothing to install: everything happens in your browser, on any computer (Windows, Mac or other).

## How to start

1. **Make your copy.** At the top of this page: **Use this template** → **Create a new repository**. Give it a name,
   choose **Private**, and create it.
1. **Open it in Claude, in the cloud.** Go to [claude.ai/code](https://claude.ai/code). If asked, connect GitHub and
   allow Claude to use your new repository. Choose the repository and start a session.
   - Use claude.ai/code in the browser, or the Claude app's Code section with a **cloud** environment. Not a folder on
     your own computer: the project needs tools that the cloud has ready and your computer doesn't.
   - If the box where you type has a mode menu showing **Auto**, choose it: Claude then asks for your permission
     much less often.
1. **Type `/setup`.** Claude asks a few questions (your app's name, a colour, your Google account), then gives you one
   command to paste into Google Cloud Shell, in your browser. About 15 minutes later, your app is live and on your
   phone.
1. **Type `/plan`** to plan your real app with Claude, then **`/build`** to build it. Each change goes live a few
   minutes after Claude finishes it, and the app updates itself the next time you open it.

The app starts as a simple notes app. That's only an example for Claude to build from: `/plan` replaces it with
yours.

## What's inside

For the curious, or for a developer helping you:

- React, TypeScript and Vite; Firebase Authentication (Google), Firestore and Hosting, on the free Spark plan.
- Security rules that let in only the owner's verified Google account, with tests.
- An installable app (PWA) that works offline, updates itself, has an address per screen, and sends security headers.
- Unit, security rules and browser tests against the Firebase emulators; lint and format; CI on every pull request;
  a deploy on every merge to `main`, with no stored keys (Workload Identity Federation).
- `CLAUDE.md` and `docs/`: the rules Claude follows, including never touching the owner's real data, and the plan.
- Three Claude skills in `.claude/skills/`: `setup`, `plan` and `build`, plus a review agent.

## Privacy

Your data lives in your own Firebase project, under your Google account. Claude works only against a local copy with
made-up test data, never your real data, and never handles passwords or keys. The app sends nothing to anyone else:
no analytics, no tracking.
