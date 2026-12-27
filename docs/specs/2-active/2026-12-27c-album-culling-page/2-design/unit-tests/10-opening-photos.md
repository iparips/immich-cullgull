---
created: 2026-12-27
updated: 2026-12-27
---

# Opening Photo Tests

## TileGrid

### getColumnCount

Test file: src/compare/tests/tile-grid.test.ts

```text
try 1..n columns, take the largest base long edge
```

```text
two portraits in a wide window
  returns 2
two landscapes in a tall window
  returns 1
sixty photos
  returns the count with the largest base
```

## PixelBudget

### allocate

Test file: src/compare/tests/pixel-budget.test.ts

```text
total within budget -> true sizes
else share evenly, giving what small photos do not need to the others
scale each side by the square root of its share
```

```text
total within the budget
  returns every true size
equal photos over the budget
  shrinks all alike, keeping their shape, to a total within it
a small photo among large ones over the budget
  keeps its true size, and the others share what is left
```

## DecodedPhoto

### release

Test file: src/compare/tests/decoded-photo.test.ts

```text
width = height = 0 on both canvases
```

```text
sets both canvases to zero size
```

## LayerChooser

### choose

Test file: src/compare/tests/layer-chooser.test.ts

```text
smallest of preview, half, full with width >= needed
none -> the widest there is
```

```text
preview is wide enough
  returns preview
more than the preview is needed, and the half is wide enough
  returns half
more than the half is needed
  returns full
more than the preview is needed, and nothing is opened yet
  returns preview
```

## PhotoDecoder

### decode

Test file: src/compare/tests/photo-decoder.test.ts

```text
createImageBitmap(file); shrink when size is smaller; make the half copy
move each to a canvas; close any bitmap left over
```

```text
size is the photo's own
  returns it unshrunk, with a half-size copy
size is smaller
  shrinks to it and closes the larger bitmap
the file is smaller than the size asked for
  does not enlarge it
the file cannot be opened
  rejects
```
