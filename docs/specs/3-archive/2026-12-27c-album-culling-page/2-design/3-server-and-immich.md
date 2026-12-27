---
created: 2026-12-27
updated: 2026-12-27
---

# Server And Immich Calls

What the page's server offers, what it asks of Immich, and how it trashes photos safely. Read against Immich v4.0.1's source on 2026-12-27.

## Routes The Page Calls

| Route                            | Does                                                                          |
|----------------------------------|-------------------------------------------------------------------------------|
| GET /api/albums                  | Lists albums with photo counts                                                |
| GET /api/albums/:id              | AlbumContents: photos, picks, looked-at photos, trash on or off, pixel budget |
| GET /api/albums/:id/other-albums | OtherAlbumNames: the other albums of each photo that has any                  |
| POST /api/albums/:id/trash       | Takes a TrashRequest, returns a TrashOutcome                                  |
| PUT /api/picks/:photoId          | Picks a photo                                                                 |
| DELETE /api/picks/:photoId       | Unpicks a photo                                                               |
| POST /api/looked-at              | Takes photo IDs, adds them to the file                                        |
| GET /api/photos/:id/:size        | thumbnail, preview or full-size, with ?edited=1 for edited ones               |

- Any other path serves the built page's files, or 404.
- Every ID must be a UUID, or the answer is 400. This stops a crafted ID reaching another Immich path.
- Errors are JSON, { message }: 403 from the guard, 409 for a refused trash, 502 when Immich fails.

## Immich Calls

| Need                | Call                                                                                     |
|---------------------|------------------------------------------------------------------------------------------|
| Albums              | GET /api/albums                                                                          |
| Album's photos      | POST /api/search/metadata, filter albumIds any [album] and trashedAt eq null, size 1000  |
| Picked photos       | The same filter, plus tagIds any [pick tag]                                              |
| Photos in two albums| The same filter, with albumIds all [album, other]                                        |
| Find the pick tag   | GET /api/tags, the tag whose value is exactly "pick"                                     |
| Pick                | PUT /api/tags with tags ["pick"], then PUT /api/tags/:id/assets                          |
| Unpick              | DELETE /api/tags/:id/assets                                                              |
| Trash on or off     | GET /api/server/features, field trash                                                    |
| Trash               | DELETE /api/assets with ids, never sending force                                         |
| Images              | GET /api/assets/:id/thumbnail with size thumbnail, preview or fullsize                   |

The key needs these permissions: album.read, asset.read, asset.view, asset.download, asset.delete, tag.read, tag.create and tag.asset. Full size needs asset.download because Immich redirects that request to the original file.

### Traps In These Calls

- Search pages by nextCursor, which Immich returns only for filter searches.
- The pick tag's ID is never kept between requests. Immich deletes tags with no photos in a nightly clean-up, so a remembered ID can go stale.
- No pick tag means no picks. Opening an album never creates one.
- PUT and DELETE /api/tags/:id/assets answer 200 even when a photo fails, with a result per photo.
- "duplicate" on PUT means already picked, and "not_found" on DELETE means already unpicked. Both count as success, and any other error fails the call.
- Picks survive Immich rereading a photo's metadata. It keeps its stored tag list, which each pick updates, and sets the photo's tags from that.
- An edited photo needs edited=true, or Immich returns the version before the edit.
- An unedited photo must not send edited=true. Immich then skips the original and returns the preview.
- The server follows Immich's redirects itself and streams the body on, with its Content-Type and Cache-Control.
- It passes the browser's abort signal on, so a closed group stops its downloads.

## Reading Other Albums

- Immich has no call for the albums of many photos at once. AlbumReader.readOtherAlbumNames asks once per other album for the photos in both, 8 calls at a time.
- A library therefore takes one small search per album, however large each album is.
- Asking per photo instead would take thousands of calls for a large album.
- The page shows its photos first and the names when they arrive.
- Both delete buttons stay disabled until then, showing "Checking other albums", since D1 has the user see the names before trashing.

## Trashing The Rest

RestTrasher.trash takes the photos to trash and the keepers the page believes are picked: the group's picks for a group, or the album's for the album.

1. Refuse when Immich's trash is off. Immich would still mark the photos trashed, but its nightly job would delete them that night.
2. Read the album's picks again. Refuse when none of the keepers is still picked.
3. Leave out any photo that is now picked, such as one tagged in Immich meanwhile.
4. Send the rest in batches of 500, one after another.
5. When a batch fails, stop and read the album again. Photos no longer in it count as moved, and the others are reported as kept. One bad ID fails a whole batch without naming it, so the album is the only honest source.
6. When that read fails too, count only the finished batches as moved, and say the page must be reloaded.

After any outcome with kept photos, the page reloads the album. That drops an ID that no longer exists in Immich, so pressing the button again works.

## Logging

The server logs to its terminal, from PageServer and main only. No line holds the API key.

| Priority | Point                            | Level | Message shape                                          |
|----------|----------------------------------|-------|--------------------------------------------------------|
| 1        | PageServer.handle, trash failed  | ERROR | Trash stopped: albumId, moved, kept, cause             |
| 1        | PageServer.handle, Immich failed | ERROR | Immich call failed: method, path, status               |
| 2        | PageServer.handle, trash done    | INFO  | Trashed: albumId, moved, kept                          |
| 2        | PageServer.handle, refused       | WARN  | Refused: method, path, reason                          |
| 3        | main, at start                   | INFO  | Culling page at address, Immich at address             |
