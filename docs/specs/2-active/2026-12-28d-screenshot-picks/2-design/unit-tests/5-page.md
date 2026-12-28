---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Page's Request, Session And Grid

## Table of Contents

1. [PageApi](#pageapi)
2. [CullSessionRepository](#cullsessionrepository)
3. [usePhotoSelection](#usephotoselection)
4. [AlbumGrid](#albumgrid)
5. [useScreen](#usescreen)
6. [MoveActionFactory](#moveactionfactory)

## PageApi

### readWeeklyPicks

Test file: src/page-api/tests/page-api.test.ts

```text
POST /api/weekly-picks with screenshots: id and isEdited of each
```

```text
posts only the ID and isEdited of each screenshot, with the signal, and returns the answer
```

PageApi.postJson is private. The present cases on applyMarks and archive cover it without a signal.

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

## AlbumGrid

Test file: src/page/views/grid/tests/grid-weekly-picks.test.tsx, new. It covers GridOpener.summarise and useAlbumGrid passing startSelectedIds on. The cases are in [7-views.md](7-views.md).

## useScreen

Test file: src/page/hooks/tests/use-screen.test.ts, new

```text
showWeeklyPicks  -> the album's photos with those IDs, comparedIds the same
closeWeeklyPicks -> the grid, only from the weekly picks
any other view   -> no screenshots
```

```text
showWeeklyPicks
  shows the screen with those photos, in the album's order
  keeps a photo that has left the album since
closeWeeklyPicks
  shows the grid at its last place, and still holds the photos
  changes nothing when another view shows
showPhotos and showGroup
  drop the photos held
```

## MoveActionFactory

### buildCopyAndDelete

Test file: src/page/hooks/move-actions/tests/move-action-factory.test.ts

```text
as the other deletes, labelled "Copy and delete" and the count
```

```text
counts and labels it as a delete, joining the present table
leaves the number out at zero
```
