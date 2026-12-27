---
created: 2026-12-27
updated: 2026-12-27
---

# Trash And Route Tests

## RestTrasher

### trash

Test file: src/server/tests/rest-trasher.test.ts

```text
trash off -> TrashRefusal
picked = PickRepository.readPickedIds; no keeper in picked -> TrashRefusal
ids = photoIds not in picked, sent in batches of 500
batch fails -> kept = ids still in AlbumReader.readPhotos(album), moved = the rest
that read fails -> moved = finished batches, kept = the rest
```

```text
trash is off in Immich
  refuses and trashes nothing
no keepers given
  refuses and trashes nothing
no keeper is still picked
  refuses and trashes nothing
every batch succeeds
  reports every photo moved and no failure
a photo was picked after the page loaded
  leaves it out and reports it kept
more than 500 photos
  sends them in batches of up to 500
the second batch fails
  sends no third batch
  reports photos gone from the album as moved and the others as kept
  gives the failure's message
the album cannot be read after a failure
  reports only finished batches as moved, and says to reload
```

## ApiRoutes

### handle

Test file: src/server/tests/api-routes.test.ts

```text
match method and path; bad UUID -> 400; call the service; JSON answer
no match -> null
```

```text
GET albums
  returns the list
GET an album
  returns its photos, picks, the looked-at IDs in it, whether trash is on and the pixel budget
GET other albums
  returns the names by photo
PUT and DELETE a pick
  picks, and unpicks, that photo
POST looked-at
  adds the IDs
POST trash
  returns the outcome
GET an image
  streams the body with its type and cache headers, and drops every other header
  passes on edited and the request's abort signal
an ID that is not a UUID, in the path or the body
  answers 400 and calls nothing
no route matches
  returns null
```

## PageServer

### handle

Test file: src/server/tests/page-server.test.ts

```text
guard refuses -> 403
routes answer, else files, else 404
TrashRefusal -> 409; ImmichError -> 502; anything else -> 500; log each
```

```text
guard refuses
  answers 403 and calls no route
route matches
  returns its answer
no route, but a file exists
  returns the file
neither
  answers 404
trash is refused
  answers 409 with the reason
trash stops part-way
  answers 200 with the outcome and logs an error with its counts
Immich fails
  answers 502 with the message, and logs it
the browser aborts an image
  logs no error
an unexpected error
  answers 500 without its details, and logs them
```
