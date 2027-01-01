---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests

No new test is needed. The tests beside the moved code move with it, and those of AlbumGrid (Culling) now run through the shared code. Together they still pass the coverage gate.

- [2-grid.md](2-grid.md) - the list of photos, its focus and its heights
- [3-cell-selection-and-menu.md](3-cell-selection-and-menu.md) - one photo's cell, the selection and the menu
- [4-culling.md](4-culling.md) - the culling code that changes

## Tests That Change More Than An Import

| Test, where it ends up                                              | What changes                                                                                             | Why                                                                 |
|---------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| src/shared/photo-grid/selection/tests/use-photo-selection.test.ts   | The session constant goes, and session leaves the ports in three calls                                   | It held a ReplacedPhotos (Culling), which shared code cannot import |
| src/shared/photo-grid/cells/tests/cell-image.test.tsx               | Each CellImage is given getImageUrlFn, a stand-in that puts the ID and the size in the address           | The addresses were PageApi's (Culling)                              |
| src/shared/photo-grid/thumbnails/tests/thumbnail-size.test.ts       | One describe block calls getCellHeight(144) where it read cellHeight. The heights expected stay the same | The 144 pixels are for culling's labels                             |
| src/shared/photo-grid/menu/tests/photo-menu-target.test.ts          | AlbumMenuTarget becomes PhotoMenuTarget, in the file's name too                                          | The rename, in its own commit                                       |
| src/culling/page/views/grid/album-menu/tests/album-menu.test.tsx    | The same name, once                                                                                      | The rename                                                          |
| src/culling/page/views/grid/album-menu/tests/ticked-albums.test.tsx | The same name, once                                                                                      | The rename                                                          |

No expected value changes in any of them. Every other test changes in its imports alone.

## Test Code That Moves

- a-grid-listing.ts goes from src/culling/testUtils to src/shared/testUtils. Only tests of the drawing folder use it.
- stubGridLayout leaves src/culling/testUtils/fake-layout.ts for src/shared/testUtils/fake-grid-layout.ts. Ten tests import it: four that move, and six that stay in culling. stubElementSize and stubResizeObserver stay, since only culling uses them.
