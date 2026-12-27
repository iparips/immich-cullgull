---
created: 2026-12-27
updated: 2026-12-27
---

# Compare And Review Component Tests

## Components

### CompareView

Test file: src/page/views/tests/compare-view.test.tsx

```text
one PhotoTile per shown photo; button text and state from GroupRest and the session
```

```text
group of six
  shows all six
H on a photo
  hides it, and Shift+H shows it again
U on a photo
  takes it out of the group
nine photos, one picked and three hidden
  button reads "Delete the rest (8, 3 hidden)"
no pick, an unsaved pick, names still loading, or trash off
  disables the button with the reason
Shift+D while the button is disabled
  trashes nothing
N, and Escape
  each move on from the group
```

### PhotoTile

Test file: src/page/views/tests/photo-tile.test.tsx

```text
the preview, with the loader's canvases over it once opened
```

```text
loading
  shows the preview
opened
  adds the canvases
full size failed, or preview size only
  labels it so
opened below its true size
  says "Reduced detail", with the hint to hide some photos as its tooltip
```

### ReviewView

Test file: src/page/views/tests/review-view.test.tsx

```text
start a RestSelection from the album's unpicked photos; confirm trashes what is selected
```

```text
opens
  shows every unpicked photo with its other albums, and both counts
the count in other albums is clicked
  shows only those photos
a photo is taken out
  lowers both counts, and confirming leaves it out
nothing is selected, no pick, an unsaved pick, names still loading, or trash off
  disables confirm with the reason
```
