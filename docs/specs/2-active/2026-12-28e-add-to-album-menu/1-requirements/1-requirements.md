---
created: 2026-12-28
updated: 2026-12-28
---

# Add photos to an album from a right-click menu

## Motivation

The page can pick, cull and archive photos, but it cannot put them in an album. To do that, the user has to find the same photos again in Immich.

The user asked for a menu on right-click, for one photo or a selection, that adds to an album. The album most recently added to comes first, and the rest run in reverse alphabetical order. The menu has a small search bar for album names, and an option to add the photos to a new album.

## In Scope

### Opening The Menu

- Right-clicking a photo in the album grid, or in the timeline's, opens a menu at the pointer, in place of the browser's own.
- Near an edge of the window, the menu shifts so that all of it is on screen.
- Photos opened alone or side by side do not get the menu, per D2 in [the decisions](decisions/1-index.md).
- Right-clicking a selected photo acts on every selected photo.
- Right-clicking a photo outside the selection acts on that photo alone, and leaves the selection as it was, per D3.
- The menu says how many photos it will add.
- Escape, or a click outside the menu, closes it and changes nothing.

### Choosing An Album

- The album most recently added to is at the top, set apart from the rest. The page remembers the last album it added to, a new one included, even after a restart.
- Until its first add, the page goes by the date Immich last updated each album, per D4. The same holds when the remembered album is not in the list.
- The other albums follow in reverse alphabetical order, Z to A.
- The album that is open is left out, since its photos are in it already. So are shared albums that the user may only view.
- A search bar above the list narrows it to albums whose name contains the text typed, in capitals or not. The order stays the same.
- The list scrolls when it is too long for the menu.
- Clicking an album adds the photos to it and closes the menu.

### Adding To A New Album

- "New album" stays in the menu whatever is in the search bar.
- It asks for a name, then makes the album in Immich with the photos in it.
- A blank name makes no album.

### After Adding

- The page says how many photos were added, and to which album. It also says how many were in it already.
- When Immich refuses some or all of the photos, the page says how many. For an album that already existed, it also says why, since Immich gives no reasons when it makes a new album.
- The photos keep their marks, their groups and their other albums, and the selection stays.
- "Also in", the line under a photo naming its other albums, includes the album at once. Where the page is still reading those names, the album shows once they arrive.

### Setup

- The API key needs two more permissions, album.create and albumAsset.create. Without them, everything else still works, and the message for a failed add names the one missing.
- The README covers the menu and the two permissions.

## References

### Task

- src/page/views/grid/photo-cells.tsx - open first: it draws the grid's photos and passes on their clicks
- src/page/hooks/grid/grid-actions.ts - open when choosing which photos the menu acts on. GridActions (page hooks) decides that for the X key today
- src/immich/album-reader.ts - open when listing the albums. AlbumReader.listAlbums (Immich client) drops the updated date and the members' roles that the menu needs. Immich does not say which member the user is
- src/page/hooks/albums/album-sorter.ts - open when ordering the list, since AlbumSorter (page hooks) already sorts names Z to A
- src/page/hooks/use-shortcuts.ts - open when adding the search bar. It ignores every key typed in a field, Escape included

### Project

- [Grid console](../../../3-archive/2026-12-28c-grid-console/1-requirements/1-requirements.md) - open when either spec is built second. It sorts every control that acts on photos into four kinds, and moves the grid's own controls into a panel

### Architecture

- [Immich v4.0.1 album service](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/album.service.ts) - open when adding photos. It shows what Immich answers for each photo, and when it changes an album's date
