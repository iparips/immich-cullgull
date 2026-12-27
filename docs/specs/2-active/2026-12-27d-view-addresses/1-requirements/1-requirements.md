---
created: 2026-12-27
updated: 2026-12-27
---

# Give each view its own address

## Motivation

The culling page keeps one address, http://localhost:2285, whatever it shows. Pressing the browser's back button while looking at a photo leaves the page altogether, and any groups are lost. Reloading goes back to the list of albums.

The user asked for the back button to work, with an address for each view: the list of albums, an album's photos, one photo, a group, and so on.

## In Scope

- These views each have an address: the list of albums, an album's grid, one photo, a group, and a comparison of selected photos.
- The browser's back and forward buttons move between the views the user opened.
- Moving between views of one album keeps its groups, its unsaved picks and "Undo delete". It does not read the album from Immich again.
- Going back to the grid starts at the photo last viewed, as "Back to the grid" does.
- Reloading an album's address, or opening it from a bookmark, opens that album. A photo's address opens that photo.
- An address that no longer leads anywhere, such as that of a deleted photo, opens the nearest view that exists and says why.
- The keyboard shortcuts and the buttons on the page keep working as they do.

What happens to a group when the user goes back, and what its address opens after a reload, are in [the decisions](decisions/1-index.md).

## References

### Task

- src/page/hooks/use-screen.ts - open first: it decides which view of an album shows, and would follow the address instead
- src/page/views/app.tsx - open when giving the list of albums and the album their addresses, since it holds the chosen album
- src/server/static-files.ts - open when serving the page at the new addresses. It answers 404 for them, as it only knows files

### Architecture

- [2-design.md](../../2026-12-27c-album-culling-page/2-design/2-design.md) - open when checking what the page remembers, and where
- [5-changes-after-review.md](../../2026-12-27c-album-culling-page/3-build/5-changes-after-review.md) - open when that design disagrees with the code, since it lists what changed later
