---
created: 2026-12-28
updated: 2026-12-28
---

# Show a photo's albums, and take photos out of them

## Motivation

A photo's card in the album grid names its other albums on one line, "Also in Beach, Prints", and cuts that line off. With long names or several albums, the user cannot tell where a photo is.

The page can add photos to an album from its right-click menu, but cannot take them out again. A photo added by mistake has to be found in Immich and removed there.

## In Scope

### The Card In The Grid

- A photo in several other albums has a list, with one album on each line under "Also in:".
- When a name is short enough to fit whole beside "Also in:", it goes on that line, so the card has room for one more:

```text
Also in: - Camera
- Other longer name
- Another longer name
```

- A photo in one other album has "Also in Beach" as a sentence, which wraps when the name is long.
- Cards keep the one height they all share, per D3 in [the decisions](decisions/1-index.md). A list that does not fit is cut off at the end of the card.
- Everything cut off is in the right-click menu.

### The Albums In The Right-Click Menu

- The menu lists the albums that the photos are in, each with a tick, above the albums they can be added to.
- The album that is open is listed too, per D1. The timeline is not an album, so it is not listed.
- For several photos, every album holding any of them is listed, per D2. One that holds only some says how many, such as "Beach, 3 of 5".
- Names in this list are never cut off. A long one wraps.
- A shared album that the user may only view is listed, but cannot be unticked.
- While the page is still reading the names of other albums, the menu says so. The rest of the menu works meanwhile.

### Taking Photos Out Of An Album

- Unticking an album takes out of it those of the photos that are in it. They stay in the library and in their other albums.
- D5 settles when that happens, and D4 whether the undo button covers it.
- Photos taken out of the open album leave the grid.
- "Also in" on the cards drops the album at once.
- The page says how many photos were taken out, and of which album. When Immich refuses some or all, it says how many and why.
- Marks, groups and the selection stay, but for photos that leave the grid.

### Adding From The Same Menu

- An album that holds only some of the photos is also among those to add to, so the rest can join it.
- An album that holds all of them is not, since adding would change nothing.

### Setup

- The API key needs one more permission, albumAsset.delete. Without it, everything else still works, and the message for a failed removal names it.
- The README covers the list in the menu and the permission.

## Out of Scope

- The photos opened alone or side by side. They have no right-click menu, and keep "Also in" on one line.

## References

### Task

- src/page/views/other-albums.tsx - open first: OtherAlbums (Culling Page) draws "Also in" on the cards, and side by side too
- src/immich/albums/album-reader.ts - open when finding the albums of a photo. AlbumReader.readOtherAlbumNames (Immich client) keeps only their names, and taking a photo out needs the album's ID
- src/page/hooks/grid/drawing/grid-rows.ts - open when changing the card. GridRows (Culling Page) places every row from one card height of 304 pixels
- src/page/views/grid/album-menu/album-menu.tsx - open when changing the menu, which has a fixed size
- src/page/session/moves/undo-history.ts - open if D4 puts removals under the undo button

### Project

- [Album menu](../../../3-archive/2026-12-28e-add-to-album-menu/2-design/2-design.md) - open when changing the menu. It built the menu and the adding that this extends
- [Weekly picks](../../../3-archive/2026-12-28d-screenshot-picks/2-design/2-design.md) - open before building. It is built on the branch screenshot-picks, not merged, and changes some of the same files

### Architecture

- [Immich v4.0.1, removeAssets](https://github.com/immich-app/immich/blob/v4.0.1/server/src/utils/asset.util.ts) - open when taking photos out. It shows which photos Immich refuses, and why
