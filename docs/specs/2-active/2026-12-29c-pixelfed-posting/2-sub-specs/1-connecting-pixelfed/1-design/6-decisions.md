---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: The Posts Page and Its Account

No decision is open. D1, in the [requirements](../../../1-requirements/2-decisions.md), holds here: the page answers on this computer only, with no login.

## Assumptions

- Pixelfed answers the made-up sign-in code as its source reads: invalid_client for a held app, and another error for a known one. The order of these checks was read in Laravel Passport 13.14.0 and OAuth2 Server 9.5.0, which v0.16.0-beta1 pins. If a server behaves differently, a held app is found only on Pixelfed's own page, and the user has to come back by themselves.
- Browsers send posts.cullgull.localhost to the computer itself, as they do cullgull.localhost. The Mac's own resolver does. Where one does not, the page cannot open there until the name is added to the hosts file.
- GitHub's runners can install Node 22 with actions/setup-node. If the workflow must stay as it is, the tests of the store need another SQLite for Node, which is a new dependency.
