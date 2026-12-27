---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Page's Request, Session And Grid

## PageApi

### readWeeklyPicks

Test file: src/page-api/tests/page-api.test.ts

```text
POST /api/weekly-picks with screenshots: id and isEdited of each
```

```text
posts only the ID and isEdited of each screenshot, with the signal, and returns the answer
```

### trash

Test file: src/page-api/tests/page-api.test.ts

```text
posts the photo IDs to the album's trash address, and returns the outcome
```

PageApi.postJson is private. The present cases on applyMarks and archive cover it without a signal.

## SessionPhotoMover

### trashPhotos

Test file: src/page/session/moves/tests/trash-photos.test.ts, new. It covers MoveSender.trash as well.

```text
true only when the outcome has no failure and no photo kept
```

```text
sends the photos given, drops them from the album, and returns true
can be undone, with those photos in lastMove
sends nothing for no photos
returns false when a photo was kept
returns false when Immich failed part of the way
returns false when the server refused
```

## CullSessionRepository

### replaceAlbum

Test file: src/page/hooks/tests/use-cull-session.test.ts

```text
passes hasMistralKey on with the other settings
```

```text
the session says whether there is a Mistral key, as the album's answer does
```

## usePhotoSelection

Test file: src/page/hooks/grid/tests/use-photo-selection.test.ts

```text
chosenIds starts as startSelectedIds
```

```text
starts with the photos given, without those no longer listed
```

The present helper passes an empty list.

## useScreen

Test file: src/page/hooks/tests/use-screen.test.ts, new

```text
showWeeklyPicks  -> the album's photos with those IDs, viewedId the first
closeWeeklyPicks -> the grid, only from the weekly picks
any other view   -> no screenshots
```

```text
showWeeklyPicks
  shows the screen with those photos, in the album's order
  keeps a photo that has left the album since
closeWeeklyPicks
  shows the grid, and still holds the photos
  changes nothing when another view shows
showPhotos and showGroup
  drop the photos held
```
