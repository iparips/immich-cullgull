---
created: 2026-12-27
updated: 2026-12-27
---

# Hook Coverage

[y] covered directly, [n] not covered, [i] incidental. Tests render in happy-dom, with stand-ins for layout.

## useShortcuts

### useShortcuts

```text
on keydown
  [y] listed key, Shift key, symbol typed with Shift
  [y] typed in a field, or with Cmd, Ctrl or Alt -> ignored
  [y] held key -> ignored, bar arrows and zoom
  [y] Space on a button -> left to the button
  [n] target is not an HTML element -> treated as the page
```

- use-shortcuts.test.tsx

Gaps: the last branch, a fallback for events sent to the window itself.

## usePhotoList

### usePhotoList

```text
[y] arrows move by one or a row, and stop at the ends
[y] a new startId takes the focus
[y] the focused photo leaves -> its place takes the focus
[y] photos return before it -> the focus stays on it
[n] a click on no photo -> nothing
```

- album-grid.test.tsx and compare-view.test.tsx

Gaps: a click between photos.

## useFullSizePhotos

### useFullSizePhotos

```text
[y] open once, render again on change
[y] shown photos passed on to the same loader
[y] closed on leaving
```

- use-full-size-photos.test.ts

## ViewportGestures, ViewportController, TileLayout And TileLayers

### listen, zoomAround, moveBy, reset, layOut, measure, paint

```text
[y] wheel: over a photo, between photos, pinch
[y] several events -> one paint
drag
  [y] moves all alike
  [y] under 3 pixels -> a click
  [y] other button, or between photos -> ignored
  [y] pointerup, pointercancel, or no button held -> ends
[y] reset, resize, preview loaded
[y] no photos -> nothing
[y] closed -> pending paint cancelled
[y] paint: preview, half or full layer
```

- use-viewport.test.tsx and tile-layers.test.ts

Gaps: the column count set by TileLayout.measure is only [i], since happy-dom has no grid.
