---
created: 2026-12-27
updated: 2026-12-27
---

# View Coverage

[y] covered directly, [n] not covered, [i] incidental. Tests render in happy-dom, with stand-ins for layout.

## AlbumGrid, GridActions And GridToolbar

### AlbumGrid

```text
[y] P, Space, G, A, Enter, R, Escape
[y] pick, group and select by click
[y] gap changed, or blank -> 10
[y] no pick -> review disabled, with the reason
[y] other albums and videos marked
```

- album-grid.test.tsx

## CompareView, CompareActions And PhotoTile

### CompareView

```text
[y] H, Shift+H, U, P, N, Escape, Shift+D and their buttons
[y] zoom and move keys
[y] delete count, and each reason it is disabled
[y] every photo hidden
[y] tile labels for each loading status
```

- compare-view.test.tsx, compare-actions.test.ts and photo-tile.test.tsx

## ReviewView

### ReviewView

```text
[y] every unpicked photo, both counts
[y] only those in other albums
[y] left out by click and by Space
[y] disabled, five reasons
[n] disabled while trashing
```

- review-view.test.tsx

Gaps: the last reason, covered in CompareView.

## App, AlbumPicker, AlbumView And OtherAlbums

### Each Component

```text
[y] choose an album; albums fail
[y] grid, compare, review and back
[y] message shown
[y] names pending, none, several
```

- app.test.tsx, album-picker.test.tsx, album-view.test.tsx and other-albums.test.tsx
