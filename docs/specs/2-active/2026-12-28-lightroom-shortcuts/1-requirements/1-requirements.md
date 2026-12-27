---
created: 2026-12-28
updated: 2026-12-28
---

# Cull with X, one photo or many

## Motivation

Lightroom rejects a photo with X and picks it with P. This page culls with C, so a Lightroom user presses the wrong key. In the album grid, culling several selected photos also takes one press per photo.

## In Scope

- X culls a photo wherever C does today: in the album grid, with one photo open, and side by side. C no longer does anything.
- X only culls. Pressed on a culled photo, it leaves the photo culled.
- U takes the cull off, in the album grid and with one photo open. On a photo that is not culled, it does nothing.
- Side by side, U still takes a photo out of the group or view. Culled photos do not show there, so there is none for it to restore.
- Side by side, "Bring back the culled" moves from Shift+C to Shift+X. Shift+C no longer does anything.
- In the album grid, with two or more photos selected, X culls all of them, and U takes the cull off every culled one.
- The photos stay selected after X and U. The exception is as today: with only the unpicked showing, an un-culled favourite becomes picked, so it leaves the grid and the selection.
- With one photo selected or none, X and U act on the focused photo, as C does today.
- A picked photo, or one marked to archive, loses that mark when X culls it, as with C today.
- P picks a photo in the same three views. It already does, so no code changes.
- The side-by-side buttons read "Cull (X)" and "Bring back the culled (Shift+X)", and the README's shortcut table matches the new keys.
- The README's Culls section says that X culls every selected photo in the grid, and that U takes the culls off.

[2-decisions.md](2-decisions.md) holds the two settled decisions and the assumptions.

## References

### Task

- src/page/hooks/grid/grid-actions.ts - open first: it holds the grid's keys and knows the selected photos
- src/page/hooks/photo/photo-actions.ts - open when changing the key for one open photo
- src/page/hooks/side-by-side/compare-actions.ts - open when changing the keys side by side. The button labels are in src/page/views/side-by-side/compare-toolbar.tsx
- src/page/session/mark-saver.ts - open when culling several photos, since it toggles, and saves one photo at a time
