---
created: 2026-12-28
updated: 2026-12-28
---

# Review: Grid Filters Design

## Design Review

2026-12-28. The reviewer said not ready, with small edits only. Ready now that all nine are fixed.

### Des-1: A read of arrangement.year was not listed [fixed]

AlbumGrid's key for PhotoCells, at src/page/views/grid/album-grid.tsx:26, takes the year from it.

Fixed: listed under what reads the arrangement, and in the References.

### Des-2: The wireframe's console was too wide [fixed]

It was 350px, against 250px in src/page/styles.css:157, which hid that the longest delete label wraps.

Fixed: redrawn at 250px, with the label on two lines.

### Des-3: The wireframe's counts contradicted each other [fixed]

90 photos of 2024 with 50 unpicked leaves 40 picked, more than the 38 it gave the album.

Fixed: the album now has 45 picked.

### Des-4: useAlbumGrid had no heading in the test plan [fixed]

Its useListing and buildArranging change.

Fixed: the plan names the existing tests that cover them and AlbumGrid.

### Des-5: The design was too long and had no table of contents [fixed]

It was 121 lines with ten sections.

Fixed: the styles and README text moved to 4-styles-and-readme.md, and both long files gained a table.

### Des-6: The gap between sections was wrong [fixed]

It said 40px, leaving out the console's own 8px gap.

Fixed: it says 48px.

### Des-7: The References contradicted the interfaces [fixed]

One said GridArrangement.toggleByMonth stays as it is.

Fixed: every method changes or goes.

### Des-8: Some names lacked their class or system [fixed]

Two methods of GridArrangement were bare.

Fixed: both name their class, and 2-interfaces.md says which package holds what.

### Des-9: An assumption could be checked now [fixed]

A real click in Chrome sends pointerdown on a dropdown. Its list of options cannot be driven by a tool.

Fixed: the assumption covers only the choice, which the acceptance criteria check.
