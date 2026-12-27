---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Deleting On The Server

All in the third commit.

## PhotoMover

### trash

Test file: src/server/moves/tests/photo-mover.test.ts

```text
read the marks, leave out the picked and those to archive
PhotoTrasher.trash(the rest)
keptIds = asked for, and not trashed
```

```text
trashes the photos given, though none is culled and no pick is named
keeps one picked since, and one marked to archive since
refuses, and trashes nothing, when Immich's trash is off
returns the failure when Immich stops part of the way
```

## AlbumRoutes

### POST /api/albums/:id/trash

Test file: src/server/routes/tests/api-routes.test.ts

```text
passes on the album and the photos, and returns the outcome
```

The check of the IDs joins the present cases on IDs that are not valid.

## PageServer

### handle

Test file: src/server/tests/page-server.test.ts

```text
photos were trashed by choice
  logs the counts, joining the present cases on a move
```
