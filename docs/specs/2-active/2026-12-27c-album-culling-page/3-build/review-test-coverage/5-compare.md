---
created: 2026-12-27
updated: 2026-12-27
---

# Compare Coverage

[y] covered directly, [n] not covered, [i] incidental. All tests here are unit tests.

## Viewport

### zoomAround, moveBy

```text
zoomAround(factor, point, maxZoom)
  [y] the point stays still
  [y] past the most -> stops
  [y] back to 1 -> whole photo
moveBy(x, y)
  [y] moves
  [y] stops at half a long edge
```

- viewport.test.ts: one test per branch

## PhotoPlacement And TileGrid

### getBaseLongEdge, getMaxZoom, getTransform, getDrawnWidth, getColumnCount

```text
[y] getBaseLongEdge: one shape, mixed shapes
[y] getMaxZoom: largest photo, never under 1
[y] getTransform: centred, same at two resolutions, same move
[y] getDrawnWidth: portrait
[y] getColumnCount: wide, tall, sixty photos
```

- photo-placement.test.ts and tile-grid.test.ts

## PixelBudget, DecodedPhoto And LayerChooser

### allocate, release, choose

```text
allocate(photos, budget)
  [y] within -> true sizes
  [y] over -> even shares
  [y] small photo -> true size, rest shared
[y] release() zeroes both canvases
choose(neededWidth, previewWidth, decoded)
  [y] preview wide enough, or nothing opened -> preview
  [y] opened no wider than the preview -> preview
  [y] half wide enough -> half
  [y] else -> full
```

- pixel-budget.test.ts, decoded-photo.test.ts and layer-chooser.test.ts

## PhotoDecoder

### decode

```text
decode(file, size)
  [y] file larger -> shrink, close the original
  [y] file no larger -> keep
  [y] half-size copy made
  [y] cannot open -> reject
```

- photo-decoder.test.ts, against a stand-in for the browser's decoder

Gaps: real decoding is not tested, as the index says.

## FullSizeLoader And FullSizePhoto

### open

```text
open(photos)
  [y] 4 downloads at once, the fifth when one ends
  [y] file arrives -> opened at its share
  [y] download fails -> failed, the rest load
```

- full-size-loader.test.ts: four tests

### setShown

```text
setShown(photoIds)
  [n] an ID not in the group -> skipped
  [y] hidden -> released, file kept
  [y] hidden before arriving, waiting or opening
  [y] share grows by a quarter -> reopened
  [y] grows by less -> left
  [y] reaches true size -> reopened
  [y] share shrinks -> released before any opens
```

- full-size-loader.test.ts: eight tests

Gaps: an ID not in the group, which useFullSizePhotos never passes.

### getStatus, getDecoded, close

```text
[y] loading, ready, reduced, preview-only, failed
[y] getDecoded: opened, or null
close()
  [y] running aborted, waiting never started
  [y] open photos released
  [y] a photo finishing late is released
```

- full-size-loader.test.ts: seven tests
