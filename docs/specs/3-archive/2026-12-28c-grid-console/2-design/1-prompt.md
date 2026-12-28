---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-28c-grid-console. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then 1-requirements.md, 4-album-grid.md, 5-viewing-photos.md, the decisions folder, 3-acceptance-criteria.md and 6-review.md in 1-requirements. D1 to D6 are settled: implement them, do not reopen them.

The change: the page's controls are sorted into Arrange, Plan, Carry out and Undo, in a console beside the album grid and in the top menu of the other two views. The grid can show its photos under month headings, and ? lists the shortcuts.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on main: the user asked for the design there. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-28:
- GridRows works out every position from one row height and one number of photos per row.
- GridScreen.measure takes the element before the list as a toolbar that covers the photos. A console at the side breaks that.
- The up and down arrows in use-photo-list.ts move by the number of photos in the first row drawn.
- useShortcuts ignores Enter and Space while a button has the focus, so Enter after clicking a button presses that button again.
- "Group by time" selects the first group, and CullState.currentIndex holds the selected one.
- SessionPhotoMover.finishGroup deletes, archives and moves on to the next group in one step.

The decision with teeth is how month headings fit a grid that draws only the rows near the screen. The design must say where each heading and row sits, what the up and down arrows do where a month ends part way along a row, and how the grid still scrolls to a photo that is not drawn. The side-by-side view uses usePhotoList too.

Also settle how the grid returns to the same scroll position when a group closes and some of the photos above have been deleted.

Secondary: the shortcuts pane. Prefer one source for its list and the keys themselves, so that they cannot disagree.

Say whether the build should ship in parts, as the console, the month headings and the deleting could each stand alone.

Plan the unit tests against the tests folders in src/page/views/grid, src/page/hooks/grid/drawing and src/page/views/side-by-side.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open. Measure speed with made-up photos, never with the user's library.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
