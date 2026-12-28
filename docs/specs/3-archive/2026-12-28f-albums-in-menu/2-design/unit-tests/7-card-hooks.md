---
created: 2026-12-28
updated: 2026-12-28
---

# Card Hook Tests

## CardLines

In src/page/hooks/grid/card/tests/card-lines.test.ts.

### build

```text
one line, or two with no short name and more names than fit: "In N other albums"
first = "Also in: - " + the first short name, or "Also in:"
rest = the other names, each after "- "
all fit: first and rest
else: first, as many of rest as leave a line, then "and K more"
```

```text
a short name after a long one
  puts the short one beside "Also in:", and the others below in their order
no short name
  has "Also in:" alone on the first line
as many lines as the list needs
  shows every name, and no count
one line fewer than the list needs
  ends with the count of those left out
one line
  counts the albums
two lines and no short name
  counts the albums
two lines, a short name and others that do not fit
  shows the short name, then the count
```

## TextMeasurer

### measure

In src/page/hooks/grid/card/tests/text-measurer.test.ts. The mocked context stands in for getContext on HTMLCanvasElement.prototype.

```text
context = one canvas's 2d context, or Infinity without one
context.font = font; return the width it measures
```

```text
there is no canvas, as in happy-dom
  returns Infinity
a canvas measures the text
  returns its width, measured in the font given
```

## AlbumSorter

### sortByName

In src/page/hooks/albums/tests/album-sorter.test.ts.

```text
names with numbers, in mixed case
  runs from Z to A, with the numbers compared as numbers
```

useCardRoom is tested through CardAlbums, since it reads the layout of what CardAlbums draws.
