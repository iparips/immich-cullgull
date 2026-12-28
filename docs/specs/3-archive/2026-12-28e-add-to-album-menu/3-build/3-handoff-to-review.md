---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff To Review

2026-12-28. Base commit af21e32. Gate: bun run verify passed on every commit. For the last commit, its steps ran one by one, the independent ones side by side.

Departures from the build spec:

- No behaviour departs. The design's paths, line numbers and buildRoutes count were out of date, and are corrected to af21e32.
- .album-menu sets max-height to none, which the design left out. Without it, the browser's own limit on a dialog cuts the menu short in a low window. The design now says so.
- Two cases left the test plan, because each repeated a branch that another case covers: names that arrive with the album among them, and a right-click with nothing selected.
- album-add-routes.test.ts casts a partial ApiServices, rather than building the services for moving photos that its routes never call.

Checked in headless Chrome on the last commit, with made-up photos and a stand-in for Immich on ports of its own:

- Every item under To Check While Building in [5-tasks.md](../2-design/5-tasks.md) passed.
- With 2,000 albums listed, each key took under 20 ms to narrow the list.
- Both missing permissions were named, and the last album was at the top on the next opening.

Left for later:

- [Weekly picks](../../../3-archive/2026-12-28d-screenshot-picks/index.md) had not merged into main when this build ended. Whichever branch merges second merges main into itself, resolves the conflicts, then runs the gate and the Chrome checks again.
- The [acceptance criteria](../1-requirements/3-acceptance-criteria.md) need a real Immich and the user's key.

Findings cleared:

- tests/max-lines-per-function, aFakeImmich (src/server/tests/fakes.ts): split the album mocks into mockAlbums
- typecheck TS2322, AddedAlbums.mergeInto (src/page/session/added-albums.ts): build the changed names as mutable arrays
