---
created: 2026-12-28
updated: 2026-12-28
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-27f-scrolling-long-grids. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then 1-requirements.md, 2-decisions.md, 3-acceptance-criteria.md and 4-review.md in 1-requirements. D1 is settled: implement it, do not reopen it.

The change: the album grid draws only the photos near the screen, so that it stays quick with tens of thousands of them. The page still reads the whole list.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch scrolling-long-grids. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-28:
- PhotoCells draws the list from the top down to the focused photo at least, and useGrowingCount adds 500 at a time until all are drawn.
- countColumns in src/page/hooks/use-photo-list.ts counts a row from the cells drawn, starting at the first. The compare view uses usePhotoList too.
- useScrollIntoView scrolls to a cell only once it is drawn.
- Clicks reach the grid through data-photo-id on the cell, and selection works on photo IDs, not on cells.
- Chrome was slow to remove thousands of cells styled with content-visibility: auto, so it was taken out of styles.css.
- happy-dom does no layout: every size and offset is 0 unless a test sets it. src/testUtils/fake-layout.ts has stubs.

The decision with teeth is how the grid knows which photos are near the screen. The design must say where the height of a cell and the number in a row come from, and how the whole grid keeps its true height. It must also say how the grid reaches a photo that is not drawn: by arrow key, on going back from a photo, and after a change of year, order or window size.

Secondary: one height for every cell. The labels and buttons can wrap to a second line and must not be cut, while the file name and album names each keep to one line.

Say whether a library is worth adding or a small hook will do. The page's only dependencies today are react and react-dom.

Plan the unit tests against src/page/views/grid/tests/grid-drawing.test.tsx, whose tests of drawing in steps this change replaces, and album-grid.test.tsx and grid-viewing.test.tsx beside it. ESLint allows 240 lines in a test file, and album-grid.test.tsx is near that.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open. Measure speed with made-up photos in headless Chrome, never with the user's library.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
