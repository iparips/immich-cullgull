---
created: 2026-12-28
updated: 2026-12-28
---

# Long Grid Unit Tests

The test plan. New test files sit in src/page/hooks/grid/drawing/tests. A row is 314px: a cell and a gap.

- [2-rows-and-screen.md](2-rows-and-screen.md) - GridRows, DrawnPhotos and GridScreen
- [3-scrolling.md](3-scrolling.md) - GridScroller and useDrawnPhotos
- [4-views.md](4-views.md) - the grid, its cells and the album names

## The Layout Stub

stubGridLayout, in src/testUtils/fake-layout.ts, adds a style element giving .grid that many 200px columns, which happy-dom's getComputedStyle reads. Each width is written out, since repeat() is read back unexpanded and counted wrongly. The stub also puts the grid 100px down the page less window.scrollY, and gives every other element no height. The function it returns removes the style, restores the spy and scrolls to 0.

happy-dom's window is 768px high. Its window.scrollTo and window.scrollBy move window.scrollY, but fire no scroll event and stop at neither end. A test fires the event itself, inside act. To change the columns, take the stub away and add another, then scroll back.

Without the stub the grid measures as one column at the top of the window, so up to five photos are all drawn. The other grid tests therefore pass as they are, "moves a whole row with the up and down arrows" included.
