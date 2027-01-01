---
created: 2027-01-01
updated: 2027-01-01
---

# Tasks

Each commit leaves `bun run build` green on its own. In the tables, page is src/culling/page and testUtils is src/culling/testUtils. A path under To is in the package the heading names, unless it is given in full. A test in a tests folder beside a file moves with it.

Move each file with git mv, and change nothing in it but its imports, unless [3-interfaces.md](3-interfaces.md) or [4-interfaces-grid-and-menu.md](4-interfaces-grid-and-menu.md) says so. Code outside a package imports its index. Code inside imports the file.

## Commits

### 1. Move The Keys To src/shared/keyboard

| From                                                              | To                             |
|-------------------------------------------------------------------|--------------------------------|
| page/hooks/shortcuts: shortcut.ts, key-names.ts, use-shortcuts.ts | src/shared/keyboard, same name |
| page/views/shortcuts-pane.tsx                                     | shortcuts-pane.tsx             |
| page/hooks/use-blur-on-click.ts                                   | use-blur-on-click.ts           |

### 2. Move The List, The Drawing And The Sizes To src/shared/photo-grid

| From                                            | To                                       |
|-------------------------------------------------|------------------------------------------|
| page/hooks/use-photo-list.ts                    | use-photo-list.ts                        |
| page/hooks/grid/drawing, all eight files        | drawing, same names                      |
| page/hooks/grid/thumbnails, all three files     | thumbnails, same names                   |
| page/views/grid/console/size-slider.tsx         | thumbnails/size-slider.tsx               |
| testUtils/a-grid-listing.ts                     | src/shared/testUtils/a-grid-listing.ts   |
| stubGridLayout, out of testUtils/fake-layout.ts | src/shared/testUtils/fake-grid-layout.ts |

Until commit 3, photo-cells.tsx, cell-image.tsx and use-album-grid.ts still use the parts. So the index also exports GridRows, GridScreen, useDrawnPhotos, and the types DrawnPhotos and GridImageSize. Until commit 4 it exports findPhotoId, for use-album-menu.ts.

### 3. Move The Selection And The Cells, And Split The Grid From Its Marks

| From                                                      | To                    |
|-----------------------------------------------------------|-----------------------|
| page/hooks/grid: chosen-photos.ts, use-photo-selection.ts | selection, same names |
| page/views/grid: cell-image.tsx, month-heading.tsx        | cells, same names     |
| The ul of page/views/grid/photo-cells.tsx                 | photo-grid.tsx        |
| The li of page/views/grid/album-cell.tsx                  | cells/photo-cell.tsx  |
| page/hooks/grid/use-album-grid.ts:54-63, 68-74 and 92-97  | use-photo-grid.ts     |

LABELS_HEIGHT goes to photo-cells.tsx (Culling) here, and GridRows gets its plain default.

### 4. Move The Menu

| From                                                                              | To                  |
|-----------------------------------------------------------------------------------|---------------------|
| page/hooks/grid/album-menu: album-menu-target.ts, use-album-menu.ts, use-modal.ts | menu, same names    |
| The dialog of page/views/grid/album-menu/album-menu.tsx                           | menu/photo-menu.tsx |

In styles.css, every .album-menu becomes .photo-menu, and every .album-menu-content becomes .photo-menu-content. The class .album-menu-list stays.

### 5. Rename What The Menu Is Called In Shared

AlbumMenuTarget becomes PhotoMenuTarget, and useAlbumMenu becomes usePhotoMenu, with their files. Besides the package, album-menu.tsx, album-grid.tsx and album-screen.tsx (Culling) use them, and the three tests the plan names. useAlbumMenuList (Culling) keeps its name.

### 6. Move The Styles To src/shared/grid.css

These rules leave src/culling/page/styles.css, in the order they have there. Lines are today's:

- 163-175, the slider
- 190-253, the grid, its headings, cells and pictures. 306-318, no text selection, and the selected and focused outlines
- 561-610, dialogs, and the menu down to its h2
- 695-724, the shortcuts pane

Import it in src/culling/page/main.tsx between base.css and styles.css. Two comments change a name: PhotoCells becomes PhotoGrid, and AlbumMenu becomes PhotoMenu. It sits beside base.css because the lint rule refuses a path into a package.

The rules now come before all of culling's. None of culling's rules sets the same property on the same element with the same weight, so the page looks the same. Compare computed styles, as under Trying It.

### 7. Change The Docs

- AGENTS.md, after "Each folder in a side is a package.": "Name none after a folder inside a page, such as grid or shortcuts, since the lint rule on imports goes by folder name."
- Project sections, in a commit of their own:
  - [4-components.md](../../../4-architecture/4-components.md): Grid's label opens "photo-grid and keyboard [Shared]", without "new". Grid moves from the class designed to the class built.
  - [1-delivery-plan.md](../../../5-delivery-plan/1-delivery-plan.md): the first step of Shared grid becomes "Built". Grid moves from the class first to the class built.
- The project's [index.md](../../../index.md): the row of Shared grid gets the build's date, and its state becomes "Enabling. Built".
- docs/user and README.md stay as they are, since the user sees no change.

## Trying It

The tests run without layout, so look at the page too. Use a copy outside the repo, against a made-up Immich: a small Bun script with a few hundred generated pictures. Leave the user's container and its ports alone.

1. Open an album before and after the move, and compare the computed styles of the grid, its menu and its shortcuts pane.
2. Scroll far down, move "Thumbnail size", select with Shift and the arrows, right-click the selection, and open and close a photo.
3. Save a thumbnail size before the move, and check that the page still opens at it after.

## What The Trial Showed

Commits 1 to 6 were made in this order in a copy outside the repo, on 1 January 2027, and then discarded. Each step of the gate was run on each commit:

- The 2099 tests in 237 files passed, as before the move. So did the coverage gate, with no new test.
- The type check, ESLint, the formatting check and all four fallow checks passed, and both pages bundled.

Two more checks:

- An import of src/culling/rules in src/shared made fallow fail with a boundary violation.
- In Chrome, every element of the grid, its menu and its shortcuts pane had the same computed styles before and after. The one difference, in some runs, was whether the menu's text field showed its focus ring.
