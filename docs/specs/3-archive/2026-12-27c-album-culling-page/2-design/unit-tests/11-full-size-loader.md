---
created: 2026-12-27
updated: 2026-12-27
---

# Full Size Loader Tests

## FullSizeLoader

### open

Test file: src/compare/tests/full-size-loader.test.ts

```text
queue downloads 4 at once in order; keep each file
on arrival, decode 2 at once at its allocated size; call onChange
```

```text
four photos
  starts every download at once
more than four photos
  starts the fifth when one finishes
a file arrives
  opens it at its allocated size and calls onChange
a download fails
  marks that photo failed and loads the rest
```

### setShown

Test file: src/compare/tests/full-size-loader.test.ts

```text
release photos no longer shown
allocate again: release those over their share, then reopen
reopen those whose share grew by a quarter or more, or reached true size
```

```text
a photo is hidden
  releases it and keeps its file
a hidden photo is shown again
  opens it without another download
a photo is hidden before its file arrives
  keeps the file unopened
shares grow by a quarter
  opens the remaining photos again, larger
shares grow by less
  leaves them as they are
a share reaches true size, having grown by less
  opens that photo again
a photo is hidden while it is opening
  releases it at once
shares shrink
  releases photos over their share before opening any
```

### getStatus

Test file: src/compare/tests/full-size-loader.test.ts

```text
loading | ready | reduced | preview-only | failed
```

```text
not yet opened
  returns loading
opened at its true size
  returns ready
opened as wide as asked, below its true size
  returns reduced, then ready once reopened at true size
opened narrower than asked
  returns preview-only
download or opening failed
  returns failed
```

### getDecoded

Test file: src/compare/tests/full-size-loader.test.ts

```text
the opened photo, or null
```

```text
not opened, or released
  returns null
```

### close

Test file: src/compare/tests/full-size-loader.test.ts

```text
abort downloads, release every photo, drop every file
```

```text
downloads are running
  aborts them and starts none that were waiting
photos are open
  releases them all
a photo finishes opening after the close
  releases it at once and does not call onChange
```
