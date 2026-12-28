---
created: 2026-12-28
updated: 2026-12-28
---

# Server Interfaces

## Server

Both in a new folder, src/server/album-adds. src/server/index.ts exports both.

```typescript
// src/server/album-adds/last-album-repository.ts
/** The last album this page added to, kept in a file until that is deleted. */
export class LastAlbumRepository { // new
  constructor(private readonly filePath: string) {}
  /** Null when there is none. */
  async read(): Promise<string | null> {}
  async write(albumId: string): Promise<void> {}
}
```

```typescript
// src/server/album-adds/album-adder.ts
export class AlbumAdder { // new
  constructor(
    private readonly albumWriter: AlbumWriter,
    private readonly lastAlbumRepository: LastAlbumRepository,
  ) {}
  async addToAlbum(albumId: string, photoIds: string[]): Promise<AlbumAddOutcome> {}
  async addToNewAlbum(name: string, photoIds: string[]): Promise<AlbumAddOutcome> {}
}
```

```typescript
// src/server/routes/route.ts
export interface ApiServices {
  albumAdder: AlbumAdder // new
  lastAlbumRepository: LastAlbumRepository // new
}
```

```typescript
// src/server/routes/album-add-routes.ts
/** Listing the albums photos can go into, and adding to one. */
export class AlbumAddRoutes { // new
  readonly routes: readonly Route[]
  constructor(private readonly services: ApiServices) {}
}
```

| Request                      | Body               | Answer          |
|------------------------------|--------------------|-----------------|
| GET /api/addable-albums      | -                  | AddableAlbums   |
| POST /api/albums/{id}/photos | { photoIds }       | AlbumAddOutcome |
| POST /api/albums             | { name, photoIds } | AlbumAddOutcome |

- The album's ID goes through RequestIds.check, not RequestIds.checkAlbum, since the timeline cannot be added to.
- A name that is blank or not text is a BadRequest: "A new album needs a name."

```typescript
// src/server/page-server.ts
export class PageServer {
  private logAdd(outcome: AlbumAddOutcome): void {} // new
}
```

PageServer.answer calls PageServer.logAdd for a POST to either path above that was answered with success. GET /api/albums shares a path with the last one, so the method counts too.

## Logging

PageServer logs all of these.

| Priority | Point                  | Level | Message shape                                                         |
|----------|------------------------|-------|-----------------------------------------------------------------------|
| 1        | PageServer.answerError | ERROR | Immich call failed: {call}, status {status}: {message}. Unchanged     |
| 2        | PageServer.logAdd      | WARN  | Last album not saved: {cause}                                         |
| 3        | PageServer.logAdd      | INFO  | Added: album {id}, added {count}, already in {count}, refused {count} |

No log line holds an album's name.

## Who Constructs What

- ApiServices: buildRoutes in src/main.ts, and the beforeEach of src/server/routes/tests/api-routes.test.ts. Both gain the two services. The new album-add-routes.test.ts builds one from aFakeImmich and aFakeAlbumAdder alone, without the services for moving photos.
- AlbumWriter, LastAlbumRepository and AlbumAdder: buildAlbumAddServices (new) in src/main.ts, which takes the sender. The file is `${REPO_ROOT}/state/last-album.txt`.
- AlbumAddRoutes: the constructor of ApiRoutes, which adds its routes to the list.
- buildMoveServices in src/main.ts takes sender and searcher in place of archiveRepository, and builds the ArchiveRepository itself. This keeps buildRoutes, its only caller, within 20 lines.
- aFakeImmich in src/server/tests/fakes.ts mocks AlbumReader.listAddable too, answering an empty list.
