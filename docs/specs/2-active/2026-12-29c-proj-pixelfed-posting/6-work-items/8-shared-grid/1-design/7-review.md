---
created: 2027-01-01
updated: 2027-01-01
---

# Design Review Notes

## Design Review

2027-01-01. Verdict: not ready, with 9 findings. All are fixed, so the stage is now ready.

### Des-1: The menu's second caller was missing [fixed]

src/culling/page/views/album-screen.tsx:33-38 opens AlbumMenu over an opened photo, outside the grid. No file of the spec named it.

Fixed: the packages' table, the diagram, the changes in culling, the rename and the test plan now name AlbumScreen and menu-of-an-opened-photo.test.tsx.

### Des-2: Changed methods had no heading in the test plan [fixed]

usePhotoMenu and PhotoMenuTarget.build had none, and four parts of culling shared one sentence.

Fixed: each has its heading, test files, pseudocode and outline. The plan is now the folder unit-tests.

### Des-3: The text for the project's docs was incomplete [fixed]

5-tasks.md left "new" on the component's label, and did not name the delivery plan or the project's index.

Fixed: commit 7 gives the change to each. The delivery plan and the index say today that the design is done.

### Des-4: Nothing showed that each commit is green on its own [fixed]

The trial had renamed the menu's types while moving them, and had moved the styles before its last change.

Fixed: commits 1 to 6 were made again in the order listed, and every step of the gate passed on each. 5-tasks.md says so.

### Des-5: "No assertion changes" was wrong [fixed]

An assertion in thumbnail-size.test.ts reads cellHeight, which becomes getCellHeight(144).

Fixed: the index and the test plan say that no expected value changes.

### Des-6: A claim about construction sites was wrong [fixed]

GridRows reads ThumbnailSize.cellHeight too, as a default.

Fixed: a table in 4-interfaces-grid-and-menu.md lists every site, before and after.

### Des-7: Line ranges took in code that stays [fixed]

The ranges of use-album-grid.ts and album-cell.tsx covered lines that stay in culling.

Fixed: they name only the lines that move.

### Des-8: Three files had no table of contents [fixed]

2-design.md, 5-unit-tests.md and 6-tasks.md had six or more sections.

Fixed: 2-design.md has one. The tasks, now 5-tasks.md, and the test plan have fewer sections.

### Des-9: Code was named without its system [fixed]

Some names in 4-interfaces-grid-and-menu.md did not say whether they are shared or culling's.

Fixed: the section, or the name, says which.
