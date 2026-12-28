---
created: 2026-12-28
updated: 2026-12-28
---

# Server Tests

## PhotoAnswers

In a new file, src/server/album-adds/tests/photo-answers.test.ts. album-adder.test.ts stays as it is, and shows that AlbumAdder still counts as before.

### getChangedIds, getUnchangedIds And countRefusals

```text
changed = answers with success
unchanged = answers whose error is unchangedError
refusals = the rest, counted by error, with null for one that gives none
```

```text
a success, a not_found, two no_permission and one with no error, with not_found as the unchanged error
  gives the success as changed
  gives the not_found as unchanged
  counts two for no_permission and one for null as refusals
a duplicate, with not_found as the unchanged error
  counts it as a refusal
```

## AlbumRemover

In a new file, src/server/album-adds/tests/album-remover.test.ts.

### remove

```text
answers = AlbumWriter.removePhotos
return the outcome of PhotoAnswers with not_found as the unchanged error
on ImmichError with a status: nothing changed, failure = its message
on any other error: throw it on
```

```text
Immich takes out some, had lost others and refuses the rest
  returns the IDs changed and unchanged, the refusals, and no failure
Immich refuses the whole request
  returns its message as the failure, and no photo changed
Immich does not answer, so the status is null
  throws the same error
AlbumWriter.removePhotos throws an error that is not an ImmichError
  throws the same error
```

### putBack

```text
as AlbumRemover.remove, with AlbumWriter.addPhotos and duplicate as the unchanged error
```

```text
Immich adds some, and had others already
  returns the IDs changed and unchanged
Immich refuses the whole request
  returns its message as the failure
```

## AlbumRemovalRoutes

In a new file, src/server/routes/tests/album-removal-routes.test.ts, built as album-add-routes.test.ts is.

### routes

```text
remove-photos: check the IDs, AlbumRemover.remove, answer its outcome
put-back-photos: check the IDs, AlbumRemover.putBack, answer its outcome
```

```text
for each of the two paths
  passes the album and the photos on, and answers with the outcome
  answers 400 and passes nothing on for an album ID that is not valid
  answers 400 and passes nothing on for the timeline
  answers 400 and passes nothing on for a photo ID that is not valid
```

## AlbumRoutes

### readOtherAlbums

Renamed from AlbumRoutes.readOtherAlbumNames. In src/server/routes/tests/api-routes.test.ts, the case at lines 107-114 takes the new name, and expects { id, name } in place of each name.

## AnswerLogger

### handle

In a new file, src/server/tests/page-server-album-changes.test.ts.

```text
on an ok answer from a path matching CHANGE_PATH
  failure null: info with the album and three counts
  else: error with the album and the cause
```

```text
photos taken out
  logs "Taken out" with the counts, and returns the outcome
photos put back
  logs "Put back" with the counts
Immich refused the whole removal, or the whole put-back
  logs an error with the cause, and no counts
the request was malformed
  logs no counts
```
