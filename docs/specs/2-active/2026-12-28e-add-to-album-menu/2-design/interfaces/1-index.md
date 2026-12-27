---
created: 2026-12-28
updated: 2026-12-28
---

# Interfaces

Every type, method and prop this change adds or changes. A comment marks each as new or says what changed.

- [2-immich-client.md](2-immich-client.md) - the shapes sent between page and server, and the calls to Immich
- [3-server.md](3-server.md) - the last album, the routes, the log and main.ts
- [4-session.md](4-session.md) - the page's requests, and the session
- [5-menu.md](5-menu.md) - the menu's hooks and views, and the grid's new props

## Limits To Keep To

ESLint fails a function over 20 lines, a component over 60, a file over 120, more than four parameters, and any for loop. A folder holds 10 files at most. Private helpers are the builder's to choose.
