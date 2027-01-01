# Features

Each feature is written so it can be tested: what the owner can do, and what they see.

## Built in (the template)

### Signing in

- Only the owner's Google account gets in; anyone else sees "isn't allowed" and can switch account.
- Signing out from the menu. On the installed app, it also removes the copy of the data kept on the phone.

### The app

- Installs on the phone from the browser, and opens without signal once installed.
- Works offline when installed: changes are kept on the phone and sync when back online. A banner says when changes
  are waiting.
- Each screen has its own address; back closes what's open.
- A new version downloads in the background; the menu's Update button switches to it, asking first if anything
  unsaved would be lost.
- Back up: everything saved as one file.

### The example: notes

- Write, edit and delete notes; Undo after a delete. Closing with changes asks first.
- The example shows every pattern end to end. `/plan` replaces it with the owner's own app.

## MVP

{{From /plan.}}
