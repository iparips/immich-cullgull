---
created: 2026-12-31
updated: 2026-12-31
---

# Requirements: Connecting Pixelfed

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. Built, and written down here after the split.

## In Scope

- The user types their server's address, approves access on that server, and returns to the Posts page. It then shows the username, the server and the day access expires.
- The return from Pixelfed's sign-in connects an account only when the user started that sign-in here.
- If the server refuses Cullgull as an app, or holds it for review, the page shows that and what the server said.
- One account at a time. Connecting again replaces it, and keeps the history.
- In the last 14 days before access expires, and once it has expired, the page asks the user to connect again.

## Assumptions

- Pixelfed accepts a return address starting with http:// and ending in .localhost. Neither version's source refuses one. If a server refuses, the sign-in needs a code the user copies across by hand.
