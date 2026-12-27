---
created: 2026-12-27
updated: 2026-12-27
---

# Zoom Tests

## Viewport

### zoomAround

Test file: src/compare/tests/viewport.test.ts

```text
zoom clamped to 1..maxZoom
offset moves so the point stays still; clamped to half a long edge
```

```text
zooming in on a point
  keeps that point where it was
zooming past the most allowed
  stops at the limit
zooming out past the whole photo
  returns to zoom 1 with no offset
```

### moveBy

Test file: src/compare/tests/viewport.test.ts

```text
offset + move, clamped to half a long edge each way
```

```text
moves the offset
moving past the edge
  stops at half a long edge
```

## PhotoPlacement

### getBaseLongEdge

Test file: src/compare/tests/photo-placement.test.ts

```text
smallest over photos of the long edge that fits the tile
```

```text
one shape
  fits it whole in the tile
portrait and landscape together
  uses the smaller of the two, so both fit
```

### getMaxZoom

Test file: src/compare/tests/photo-placement.test.ts

```text
2 * largest long edge / (base * pixelRatio), at least 1
```

```text
photos of different sizes
  uses the largest
every photo under half the base long edge
  returns 1, never less
```

### getTransform

Test file: src/compare/tests/photo-placement.test.ts

```text
scale = drawn width / layerWidth
translate so the offset point sits at the tile centre
```

```text
no offset
  centres the photo in the tile
the same photo at two resolutions
  covers the same rectangle for both
portrait and landscape with one offset
  moves both by the same distance
```

### getDrawnWidth

Test file: src/compare/tests/photo-placement.test.ts

```text
base * zoom * width / long edge
```

```text
portrait photo
  returns its shorter side
```
