---
created: 2026-12-28
updated: 2026-12-28
---

# Wire And Server Interfaces

## Sent Between Page And Server

```typescript
// src/wire/models/album-summary.ts
export type NamedAlbum = Pick<AlbumSummary, 'id' | 'name'> // new
```

```typescript
// src/wire/models/other-albums.ts, replaces other-album-names.ts
/** By photo ID. A photo in no other album may be left out. */
export type OtherAlbumsByPhoto = Record<string, readonly NamedAlbum[]> // new, replaces OtherAlbumNames
```

```typescript
// src/wire/models/album-adds/album-change-outcome.ts
/** What Immich did with photos to take out of an album, or to put back in it. */
export interface AlbumChangeOutcome { // new
  albumId: string
  changedIds: string[]
  /** Were out already, or in already. */
  unchangedIds: string[]
  refusals: PhotoRefusal[]
  /** Why Immich refused the whole request. Null when it answered for each photo. */
  failure: string | null
}
```

## Immich Client

```typescript
// src/immich/albums/album-reader.ts
export class AlbumReader {
  readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {} // renamed from readOtherAlbumNames, and keeps the IDs
}
```

```typescript
// src/immich/albums/album-writer.ts
export interface PhotoAnswer { // renamed from PhotoAddition, since a removal is answered alike
  id: string
  success: boolean
  error?: string
}

export class AlbumWriter {
  addPhotos(albumId: string, photoIds: string[]): Promise<PhotoAnswer[]> {} // return type renamed
  removePhotos(albumId: string, photoIds: string[]): Promise<PhotoAnswer[]> {} // new
}
```

AlbumWriter.removePhotos sends DELETE /api/albums/{id}/assets with { ids }. A 403 reads "The API key lacks albumAsset.delete." A 400 or 404 reads "The album is gone from Immich, or you may no longer take photos out of it." The index of src/immich exports PhotoAnswer in place of PhotoAddition.

## Page Server

```typescript
// src/server/album-adds/photo-answers.ts
/** Immich's answers for the photos of one request, sorted by what became of each. */
export class PhotoAnswers { // new, takes countRefusals and isAlreadyIn from AlbumAdder
  /** unchangedError is Immich's word for a photo that was already where it was wanted. */
  constructor(answers: readonly PhotoAnswer[], unchangedError: 'duplicate' | 'not_found') {}
  getChangedIds(): string[] {}
  getUnchangedIds(): string[] {}
  countRefusals(): PhotoRefusal[] {}
}
```

```typescript
// src/server/album-adds/album-remover.ts
/** Takes photos out of an album, and puts them back without making it the last album added to. */
export class AlbumRemover { // new
  constructor(albumWriter: AlbumWriter) {}
  remove(albumId: string, photoIds: string[]): Promise<AlbumChangeOutcome> {}
  putBack(albumId: string, photoIds: string[]): Promise<AlbumChangeOutcome> {}
}
```

Both turn an ImmichError with a status into an outcome whose failure is its message, with no photo changed. An ImmichError with a null status is thrown on, since Immich did not answer.

```typescript
// src/server/routes/album-removal-routes.ts
/** Taking photos out of an album, and putting them back. */
export class AlbumRemovalRoutes { // new
  readonly routes: readonly Route[]
  constructor(services: ApiServices) {}
}
```

| Method and path                       | Body         | Answers            |
|---------------------------------------|--------------|--------------------|
| POST /api/albums/{id}/remove-photos   | { photoIds } | AlbumChangeOutcome |
| POST /api/albums/{id}/put-back-photos | { photoIds } | AlbumChangeOutcome |

Both check the album with RequestIds.check, which refuses the timeline, and the photos with RequestIds.checkAll.

```typescript
// src/server/routes/route.ts
export interface ApiServices {
  albumRemover: AlbumRemover // new
}
```

ApiServices is built in one place, buildRoutes (src/main.ts). It passes one AlbumWriter to buildAlbumAddServices, which adds the AlbumRemover made from it. main.ts has no line to spare for a local there. The route tests get theirs from aFakeAlbumAdder (src/server/tests/fakes.ts), which gains it too. The index of src/server exports AlbumRemover, since main.ts may import it only from there.

ApiRoutes adds the routes of AlbumRemovalRoutes (new) to its list.

```typescript
// src/server/answer-logger.ts
export class AnswerLogger { // new, takes the logging of answers from PageServer
  log(request: Request, answer: Response): Promise<void> {}
}
```

PageServer has no room for more, so the logging of answers moves out first. AnswerLogger's CHANGE_PATH matches both new paths.
