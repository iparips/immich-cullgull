---
created: 2026-12-28
updated: 2026-12-28
---

# README Text

Replacement text for README.md, by its lines at commit fde4abd. The number is the commit that brings it, from [the build order](6-tasks.md).

## Table Of Contents

1. [What It Does](#what-it-does)
2. [Setup](#setup)
3. [The Keys](#the-keys)
4. [The Four Kinds Of Button](#the-four-kinds-of-button)
5. [Adding To An Album](#adding-to-an-album)
6. [Deleting And Restoring](#deleting-and-restoring)

## What It Does

Line 34, commit 8. Its third sentence becomes:

```markdown
Undo takes culls, deletes, archives and removals from an album back, one at a time.
```

Line 36, commit 7:

```markdown
- Lists the albums a photo is in on its card. From a right-click menu, takes photos out of them, or adds photos to another album or a new one.
```

Commit 4 brings only the first sentence, before the line as it is today.

## Setup

Line 51, commit 7, with "albumAsset.delete" on a line of its own after "albumAsset.create" in the list below it:

```markdown
The key needs these twelve permissions:
```

Line 65, commit 7:

```markdown
Only archiving and changing favourites use asset.update. Only adding photos to albums uses albumAsset.create, only taking them out uses albumAsset.delete, and only making a new album uses album.create. Without them, everything else still works.
```

Commit 8 changes "Only adding photos to albums uses albumAsset.create" to "Only adding photos to albums, or putting them back, uses albumAsset.create".

## The Keys

Line 90, commit 8. All three cells of Z read:

```markdown
Undo the last cull, delete, archive or removal
```

The table's columns are padded to match.

## The Four Kinds Of Button

Line 119, commit 8:

```markdown
- Undo takes back the culls, deletes, archives and removals from an album one at a time, the latest first.
```

## Adding To An Album

Lines 159-167, commit 7. The section becomes "Albums Of A Photo":

```markdown
## Albums Of A Photo

Each card in the album grid lists the other albums the photo is in. When they do not all fit, the card says how many more there are.

Right-click a photo to see every album it is in, and to add it to another. Right-click a selected photo to do the same for every selected one. The menu says how many photos it is for.

To take the photos out of an album, untick it. They leave it at once, and the menu stays open.

- The photos stay in your library and in their other albums. Taken out of the album you are in, they leave the grid.
- "Beach, 3 of 5" means that three of the five photos are in Beach. Unticking it takes out those three.
- You cannot untick a shared album that you may only view.

To add the photos to an album, choose it from the list below.

- The last album you added to here is at the top, and the rest run from Z to A. Type in the search bar to find one by name.
- "New album" asks for a name, and makes the album with the photos in it.
- The photos stay in the album you are in, with their marks.
- Albums that hold all the photos already are not listed, nor are shared albums that you may only view.
- The page remembers the last album in state/last-album.txt. Until your first add, or after you delete that file, the album that Immich updated last is at the top.
```

Commit 8 adds after "They leave it at once, and the menu stays open.":

```markdown
Tick it again to put them back, or close the menu and press Z. Adding to an album has no undo.
```

It also adds a bullet after "You cannot untick a shared album that you may only view.":

```markdown
- Someone else's photo can come out of a shared album too, and Immich may then refuse to put it back.
```

## Deleting And Restoring

Line 226, commit 8. Its first sentence becomes:

```markdown
The undo button, in every view, takes back the latest cull, delete, archive or removal from an album, then the one before it.
```
