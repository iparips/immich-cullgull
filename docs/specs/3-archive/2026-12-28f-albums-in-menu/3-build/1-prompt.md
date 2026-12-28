---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Starts the build in a fresh session.

```text
Build the spec in docs/specs/3-archive/2026-12-28f-albums-in-menu: the album grid's cards list each photo's other albums, and the right-click menu takes photos out of albums and puts them back.

Read first: index.md, everything in 1-requirements, then in 2-design: 2-design.md, 5-overlapping-changes.md, 6-tasks.md and 8-decisions.md. Read the rest just before the commit that needs it: 3-the-card.md for the card, 4-the-menu.md for the menu, the wireframes for both, 7-readme-text.md for commits 4, 6 and 7, and with each commit its files in interfaces and unit-tests.

Stay on the branch albums-in-menu. Repo conventions are in AGENTS.md.

Verify before trusting:
- The design was written against commit fde4abd. Correct it where paths, line numbers or signatures have moved since.
- The room left in each package and function, as 6-tasks.md counts it.
- What Immich does was read in the source of v4.0.1, not tried on a running server.

Before finishing, check in headless Chrome what 6-tasks.md lists. Use made-up photos and a stand-in for Immich, never the user's library. Port 2285 may be in use by the user's page: leave it alone, and use another port.

Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
