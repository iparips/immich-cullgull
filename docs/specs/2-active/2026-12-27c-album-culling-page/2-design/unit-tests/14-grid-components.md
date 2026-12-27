---
created: 2026-12-27
updated: 2026-12-27
---

# Grid Component Tests

## Components

### App

Test file: src/page/views/tests/app.test.tsx

```text
AlbumPicker until an album is chosen, then AlbumView
```

```text
an album is chosen
  shows it
```

### AlbumPicker

Test file: src/page/views/tests/album-picker.test.tsx

```text
PageApi.listAlbums, then onChoose
```

```text
lists albums with counts, and passes on the one chosen
albums cannot be read
  shows the message
```

### AlbumView

Test file: src/page/views/tests/album-view.test.tsx

```text
hold the session; show AlbumGrid, CompareView or ReviewView
```

```text
opens the compare view and the review, and returns to the grid from each
```

### AlbumGrid

Test file: src/page/views/tests/album-grid.test.tsx

```text
P picks the focused photo; Space selects; G groups; A groups by time with the gap
```

```text
P on the focused photo
  picks it, or unpicks a picked one
selecting two photos, then G
  groups them by hand
A with the gap changed to 30
  groups by time at 30 seconds
no pick in the album
  disables the review button and says why
```

### OtherAlbums

Test file: src/page/views/tests/other-albums.test.tsx

```text
null -> checking; none -> nothing; else the names
```

```text
names still being read
  says it is checking
no other album
  shows nothing
two other albums
  lists both
```
