---
created: 2026-12-28
updated: 2026-12-28
---

# Wire And Immich Client Interfaces

## Sent Between Page And Server

```typescript
// src/wire/models/album-adds/addable-albums.ts
export interface AddableAlbum extends AlbumSummary { // new
  updatedAt: string
}

export interface AddableAlbums { // new
  albums: AddableAlbum[]
  /** The last album added to here. Null before the first add. It may not be among the albums. */
  lastAlbumId: string | null
}
```

```typescript
// src/wire/models/album-adds/album-add-outcome.ts
export interface PhotoRefusal { // new
  /** Immich's own word, or null when it gives none. */
  reason: string | null
  count: number
}

export interface AlbumAddOutcome { // new
  albumId: string
  /** The photos added or already in it. Every one asked for when Immich does not say which. */
  inAlbumIds: string[]
  addedCount: number
  alreadyInCount: number
  refusals: PhotoRefusal[]
  /** Why the album could not be saved as the last one. Null when it was, or nothing was added. */
  rememberFailure: string | null
}
```

## Immich Client

```typescript
// src/immich/albums/album-reader.ts, moved
export class AlbumReader {
  /** The user's own albums, and those shared with them that they may add to. */
  async listAddable(): Promise<AddableAlbum[]> {} // new
}
```

FoundAlbum, in the same file, gains updatedAt and albumUsers, a list of { user: { id: string }, role: 'owner' | 'editor' | 'viewer' }. AlbumReader.listAlbums does not change.

```typescript
// src/immich/albums/album-writer.ts
export interface PhotoAddition { // new, Immich's answer for one photo
  id: string
  success: boolean
  error?: string
}

export interface CreatedAlbum { // new
  id: string
  photoCount: number
}

export class AlbumWriter { // new
  constructor(private readonly sender: ImmichRequestSender) {}
  async addPhotos(albumId: string, photoIds: string[]): Promise<PhotoAddition[]> {}
  async createAlbum(name: string, photoIds: string[]): Promise<CreatedAlbum> {}
}
```

src/immich/index.ts exports AlbumWriter, and AlbumReader from its new path. src/immich and src/wire/models each hold 10 files already, so album-reader.ts moves to a new folder, src/immich/albums, with its test, and the two shapes get a folder of their own.
