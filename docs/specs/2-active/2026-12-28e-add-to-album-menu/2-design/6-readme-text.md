---
created: 2026-12-28
updated: 2026-12-28
---

# README Text

The sections not named here stay as they are. The text to replace is what the grid console leaves.

## What It Does

After the bullet on opening an album, add:

> - Adds photos to another album, or to a new one, from a right-click menu.

## Setup

"The key needs these nine permissions" becomes "The key needs these eleven permissions". After album.read, the list gains:

> - album.create
> - albumAsset.create

"Only archiving and changing favourites use asset.update. Without it, everything else still works." becomes:

> Only archiving and changing favourites use asset.update. Only adding photos to albums uses albumAsset.create, and only making a new album uses album.create. Without them, everything else still works.

## Adding To An Album

A new section after "Archiving", with its line in the table of contents. The entries after it move down one:

> ## Adding To An Album
>
> Right-click a photo in the album grid to add it to another album. Right-click a selected photo to add every selected one. The menu says how many it will add.
>
> - The last album you added to here is at the top, and the rest run from Z to A. Type in the search bar to find one by name.
> - "New album" asks for a name, and makes the album with the photos in it.
> - The photos stay in the album you are in, with their marks. To take one out of an album again, use Immich.
> - Shared albums that you may only view are not listed.
> - The page remembers the last album in state/last-album.txt. Until your first add, or after you delete that file, the album that Immich updated last is at the top.

## The Form For The First Of The Two Commits

The README changes with commits 3 and 4 of [the build order](5-tasks.md). Commit 3 has all of the text above, but for these:

- The bullet under What It Does reads "Adds photos to another album from a right-click menu."
- The key needs "these ten permissions", and the list gains albumAsset.create alone.
- The Setup sentence reads "Only adding photos to albums uses albumAsset.create."
- The bullet on "New album" is left out.
