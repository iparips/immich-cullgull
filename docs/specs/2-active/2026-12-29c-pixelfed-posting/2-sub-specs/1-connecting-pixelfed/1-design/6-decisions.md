---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: The Posts Page and Its Account

No decision is open. D1, in the [requirements](../../../1-requirements/2-decisions.md), holds here: the page answers on this computer only, with no login.

## D3: When a server holds Cullgull for review, should pressing "Connect" again keep waiting, or register again? [resolved 2026-12-29]

### Decision

Option 1. The user: "go with recommendation". The app table gains was_accepted, in migration 1, since that is not released. Where the sequence in [3-sign-in.md](3-sign-in.md) and the interfaces differ, this decision holds.

### Problem

Some Pixelfed servers let an administrator review each new app before it can sign anyone in. Cullgull registers itself as an app on the first "Connect". If it is held, the page says: "pixelfed.example registered Cullgull, but does not let it sign anyone in yet. An administrator may have to approve it first."

Cullgull keeps that registration. On the next "Connect" it tests it, is refused, registers again, and forgets the first one. The server gives the same refusal for an app that is held and one that was deleted, so Cullgull cannot tell them apart by asking.

Scenario: the user presses "Connect" on Monday and is held. They press it again on Tuesday to see if it works yet. On Wednesday the administrator approves Monday's registration, and the user presses "Connect" once more.

### Option 1: Keep Waiting For An App That Has Never Worked

Cullgull remembers whether a server has ever accepted its registration. One never accepted is taken as held, so Tuesday's press shows the same message and registers nothing. Wednesday's press works. One that was accepted before, and is now refused, is replaced as today.

Pros
- The administrator sees one request, not one for each press.

Cons
- If the administrator deletes the held app, Cullgull waits for it forever. The way out is to delete state/posting/posting.sqlite.
- It adds a column to the table of apps. Nothing is released yet, so no stored data has to change.

### Option 2: Register Again, And Warn The User

The behaviour stays. The message gains a sentence asking the user not to press "Connect" again until the app is approved. In the scenario, Wednesday's press fails unless the administrator also approves Tuesday's registration.

Pros
- A deleted app is replaced at the next press, with nothing for the user to clean up.

Cons
- One early press still undoes the wait, and the administrator's list fills with copies of Cullgull.

### Recommendation

Option 1: checking whether an app is approved yet is the natural thing to do, and should not undo the approval.

## Assumptions

- Pixelfed answers the made-up sign-in code as its source reads: invalid_client for a held app, and another error for a known one. The order of these checks was read in Laravel Passport 13.14.0 and OAuth2 Server 9.5.0, which v0.16.0-beta1 pins. If a server behaves differently, a held app is found only on Pixelfed's own page, and the user has to come back by themselves.
- Browsers send posts.cullgull.localhost to the computer itself, as they do cullgull.localhost. The Mac's own resolver does. Where one does not, the page cannot open there until the name is added to the hosts file.
- GitHub's runners can install Node 22 with actions/setup-node. If the workflow must stay as it is, the tests of the store need another SQLite for Node, which is a new dependency.
