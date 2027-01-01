---
created: 2027-01-01
updated: 2027-01-01
---

# Design: Shared Grid

## Goal

Move the grid, its selection, its right-click menu and "Thumbnail size" from src/culling to src/shared, so that the Ungrouped page can use them. Nothing changes for the user.

- [3-interfaces.md](3-interfaces.md) - what each package exports, and the types of the cell and the selection
- [4-interfaces-grid-and-menu.md](4-interfaces-grid-and-menu.md) - the grid, the menu, and what changes in culling
- [5-unit-tests.md](5-unit-tests.md) - which tests move, and the few that change more than an import
- [6-tasks.md](6-tasks.md) - the commits, each file's move, the styles and the docs
- [7-decisions.md](7-decisions.md) - two assumptions, and no open decision

## The Line

Shared code knows photos, their months, which has the focus and which are selected. It knows nothing of what a photo is for. Culling passes in everything else.

| Part              | Shared: every grid does it                             | Culling keeps                                             | How culling passes it in                             |
|-------------------|--------------------------------------------------------|-----------------------------------------------------------|------------------------------------------------------|
| List of photos    | Draws the rows near the window, under months           | Filter, year, order, and whether by month                 | A GridListing, built from the photos it chose        |
| Cell              | Picture, selected and focused outlines                 | Marks, group colour, star, file name and size             | PhotoGrid's renderCellFn, which returns an AlbumCell |
| Height of a cell  | Picture, plus the room asked for                       | Three lines of labels: 144 pixels                         | PhotoGrid's labelsHeight                             |
| Picture addresses | Thumbnail first, preview over it                       | Its server's routes, and the version of an edit           | PhotoCell's getImageUrlFn, given PageApi.getImageUrl |
| Focus             | Arrows and clicks move it                              | Going to the first photo of a group just selected         | usePhotoGrid's startId                               |
| Selection         | Click, Shift and click, Shift and arrows               | A cropped photo's replacement stays selected              | usePhotoGrid's replacedPhotos                        |
| Place on return   | Keeps a row at its height                              | Which photos were compared, and when the place is used    | usePhotoGrid's returnPlace                           |
| Keys              | Reads keys, lists them in the pane                     | What P, X, U, G, F, A, Enter and the rest do              | Shortcut objects, given to useShortcuts              |
| Right-click menu  | Which photos it acts on, where it opens, how it closes | Every entry: albums ticked, albums to add to, a new album | PhotoMenu's heading and children                     |
| Thumbnail size    | Slider, steps, saving it                               | Nothing                                                   | -                                                    |

Groups to compare stay in GridOpener (Culling), and picks and culls in GridActions and SelectionActions (Culling). None of the three moves.

## Two Packages

| Package               | Holds                                                                                                     | Used in culling by                  |
|-----------------------|-----------------------------------------------------------------------------------------------------------|-------------------------------------|
| src/shared/keyboard   | Shortcut, useShortcuts, ShortcutsPane, and useBlurOnClick                                                 | Every view of an album              |
| src/shared/photo-grid | PhotoGrid, PhotoCell, usePhotoGrid, usePhotoList, and the drawing, selection, menu and thumbnails folders | The grid, and the list side by side |

Keys are apart from the grid because the crop, photo and weekly picks views use them without one.

The packages cannot be called grid and shortcuts. The lint rule on imports goes by folder name, so a package called grid makes it refuse culling's own ./grid/album-grid.

```mermaid
flowchart LR
    AlbumGrid["AlbumGrid [Culling]<br/>Responsibility: joins the grid, its console and its menu"]
    UseAlbumGrid["useAlbumGrid [Culling]<br/>Responsibility: says what keys and clicks do when culling"]
    PhotoCells["PhotoCells [Culling]<br/>Responsibility: finds each photo's marks and group"]
    AlbumCell["AlbumCell [Culling]<br/>Responsibility: draws marks and labels"]
    AlbumMenu["AlbumMenu [Culling]<br/>Responsibility: offers albums"]

    subgraph Shared["Shared [src/shared]"]
        UsePhotoGrid["usePhotoGrid [Shared, new]<br/>Responsibility: keeps the focus and the selection"]
        PhotoGrid["PhotoGrid [Shared, new]<br/>Responsibility: draws the rows near the window"]
        PhotoCell["PhotoCell [Shared, new]<br/>Responsibility: draws a picture, and its outlines"]
        PhotoMenu["PhotoMenu [Shared, new]<br/>Responsibility: opens at the pointer, and closes"]
        Keyboard["keyboard [Shared, new]<br/>Responsibility: runs the action of each key"]
    end

    AlbumGrid --> UseAlbumGrid & PhotoCells & AlbumMenu
    UseAlbumGrid --> UsePhotoGrid & Keyboard
    PhotoCells --> PhotoGrid & AlbumCell
    AlbumCell --> PhotoCell
    AlbumMenu --> PhotoMenu
    UsePhotoGrid --> Keyboard
```

Arrows: uses-relationship (client to supplier).

## Choices Worth Knowing

- AlbumCell (Culling) stays wrapped in memo, and is given only values that compare equal from one render to the next. So moving the focus still redraws two cells and not hundreds. PhotoCell (Shared, new) is not wrapped, since its children are new each time.
- The saved thumbnail size keeps its name, immich-keepers.thumbnail-size, so the user's size survives. Posting can use the same name: the browser keeps storage apart by address, and the Posts page has its own. [Saved data](../../../../../../user/8-settings-and-saved-data.md) already says so of culling's two addresses.
- GridPlace (Culling today) keeps the words compared and setCompared. They only name photos another view showed, so the grid can bring one into sight. Posting never has to call them.
- What posting will call loses its album name: AlbumMenuTarget becomes PhotoMenuTarget, and useAlbumMenu becomes usePhotoMenu. That is a commit of its own, after the move.
- Clicks stay in GridActions.handleClick (Culling), since a click may land on "Pick", "Cull" or a group's label. What is left for every grid is two calls, PhotoSelection.toggle and PhotoSelection.selectTo.

## How It Was Checked

The whole move was tried in a throwaway copy outside the repo on 1 January 2027, and then discarded.

- Every test passed, 2099 in 237 files, as before the move, and so did the coverage gate, with no new test.
- The type check, ESLint and each fallow check passed, and both pages bundled.
- An import of src/culling/rules in src/shared made fallow fail with a boundary violation.
- In Chrome, every element of the grid, its menu and its shortcuts pane had the same computed styles before and after. The one difference, in some runs, was whether the menu's text field showed its focus ring.

The names and commits differ a little from the trial's: it renamed the menu's types in the same step as their move, and moved the styles last.

## For Ungrouped

Ungrouped gets a grid, and has to bring the rest:

- Its own cell around PhotoCell, in memo, with a labelsHeight to suit. The [wireframe](../../../3-wireframes/5-ungrouped.svg) shows no labels.
- Addresses on posting's server for a thumbnail and a preview of any photo in the album.
- The view of one large photo, which Enter and a double-click open. Culling's is tied to marks, crops and comparing, so it does not move.
- src/shared/grid.css, imported in src/posting/page/main.tsx between base.css and its own styles.

## Out Of Scope

- The console beside the grid, with its filters, sorting and "Auto group".
- CullShortcuts, UndoShortcut and ZoomShortcuts (Culling), whose actions are culling's or the large view's.
- CopyNameButton, FileSize, FavouriteStar and MarkButtons (Culling), which Ungrouped does not ask for.

## References

- [index.md](../index.md) - when this is done
- [Ungrouped's requirements](../../5-ungrouped/1-requirements/1-requirements.md) - what the moved code is for
- src/culling/page/hooks/grid/use-album-grid.ts:40-97 - the lines usePhotoGrid takes over
- src/culling/page/views/grid/photo-cells.tsx:16-88 - what splits into PhotoGrid and PhotoCells
- src/culling/page/views/grid/album-cell.tsx:24-58 - the li that becomes PhotoCell
- src/culling/page/views/grid/album-menu/album-menu.tsx:24-54 - the dialog that becomes PhotoMenu
- src/culling/page/hooks/grid/use-photo-selection.ts:19-23 and 38-47 - the tie to the session
- src/culling/page/hooks/grid/thumbnails/thumbnail-size.ts:3-4 and 26-28 - the height of culling's labels
- .fallowrc.jsonc:8-18 - the zones
- eslint.config.mjs:84 - the rule that goes by folder name
