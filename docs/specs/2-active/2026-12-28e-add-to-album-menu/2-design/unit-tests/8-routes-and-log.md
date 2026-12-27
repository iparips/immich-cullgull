---
created: 2026-12-28
updated: 2026-12-28
---

# Route And Log Tests

## AlbumAddRoutes

### routes

In a new file, src/server/routes/tests/album-add-routes.test.ts, through ApiRoutes.handle.

```text
GET /api/addable-albums
  returns the albums and the last album's ID
POST /api/albums/{id}/photos
  passes on the album and photos, and returns the outcome
  answers 400 for the timeline, a malformed album ID or a malformed photo ID
POST /api/albums
  passes on the trimmed name and the photos, and returns the outcome
  answers 400 for a name that is blank, missing or not text
GET /api/albums
  still returns the picker's list
```

## ApiRoutes

### constructor

Adds AlbumAddRoutes' routes to the list. The cases above reach it.

## PageServer

### handle

This covers PageServer.answer and PageServer.logAdd. In src/server/tests/page-server.test.ts.

```text
if POST to /api/albums or /api/albums/{id}/photos, and the answer is ok: PageServer.logAdd
PageServer.logAdd: INFO with the counts, refusals summed; WARN with rememberFailure when there is one
```

```text
photos added to an album, or to a new one
  logs the album's ID and the three counts
  returns the outcome unread
the last album could not be saved
  also logs a warning with the cause
an add answered with 400
  logs no counts
GET /api/albums
  logs nothing
```
