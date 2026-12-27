---
created: 2026-12-27
updated: 2026-12-27
---

# Shared And Immich Interfaces

The shapes that cross between server and page, one per file in src/wire/models/:

```typescript
interface AlbumSummary { id: string; name: string; photoCount: number } // album-summary.ts
interface Photo { // photo.ts
  id: string
  fileName: string
  takenAt: string // Immich's fileCreatedAt, an exact moment
  width: number // as displayed, after rotation and edits; 1 by 1 when Immich does not know the size
  height: number
  isVideo: boolean
  isEdited: boolean
}
interface AlbumContents { photos: Photo[]; pickedIds: string[]; lookedAtIds: string[]; isTrashOn: boolean; fullSizePixelBudget: number } // album-contents.ts
type OtherAlbumNames = Record<string, string[]> // other-album-names.ts, keyed by photo ID
interface TrashRequest { photoIds: string[]; keeperIds: string[] } // trash-request.ts
interface TrashOutcome { movedIds: string[]; keptIds: string[]; failure: string | null } // trash-outcome.ts
type FetchFn = (url: string, init: RequestInit) => Promise<Response> // fetch-fn.ts, so tests can pass a fake
type ImageSize = 'thumbnail' | 'preview' | 'full-size' // image-size.ts
```

Work limited to a few tasks at once, used by both sides, in src/concurrency/concurrency-limiter.ts:

```typescript
class ConcurrencyLimiter {
  constructor(limit: number) {}
  run<T>(taskFn: () => Promise<T>): Promise<T> {} // starts tasks in the order given
}
```

The Immich calls, in src/immich/:

```typescript
// immich-error.ts
class ImmichError extends Error {
  constructor(message: string, readonly status: number | null) {} // null when Immich did not answer
}

// immich-request-sender.ts: the only class holding the API key
class ImmichRequestSender {
  constructor(serverUrl: string, apiKey: string, fetchFn: FetchFn) {}
  sendJson<T>(method: string, path: string, body?: unknown): Promise<T> {}
  fetchImage(path: string, signal: AbortSignal): Promise<Response> {}
}

// asset-searcher.ts
const SEARCH_PAGE_SIZE = 1000
interface AssetFilter { albumIds: { any: string[] } | { all: string[] }; tagIds?: { any: string[] } }
class AssetSearcher {
  constructor(sender: ImmichRequestSender) {}
  findPhotos(filter: AssetFilter): Promise<Photo[]> {} // never returns trashed photos
}

// album-reader.ts
const ALBUM_SEARCHES_AT_ONCE = 8
class AlbumReader {
  constructor(sender: ImmichRequestSender, searcher: AssetSearcher) {}
  listAlbums(): Promise<AlbumSummary[]> {}
  readPhotos(albumId: string): Promise<Photo[]> {} // oldest first
  readOtherAlbumNames(albumId: string): Promise<OtherAlbumNames> {}
}

// pick-repository.ts: picks are held in Immich, as a tag
const PICK_TAG = 'pick'
class PickRepository {
  constructor(sender: ImmichRequestSender, searcher: AssetSearcher) {}
  readPickedIds(albumId: string): Promise<string[]> {}
  pick(photoId: string): Promise<void> {}
  unpick(photoId: string): Promise<void> {}
}

// asset-trasher.ts
class AssetTrasher {
  constructor(sender: ImmichRequestSender) {}
  isTrashOn(): Promise<boolean> {}
  trash(photoIds: string[]): Promise<void> {}
}

// image-reader.ts
class ImageReader {
  constructor(sender: ImmichRequestSender) {}
  readImage(photoId: string, size: ImageSize, isEdited: boolean, signal: AbortSignal): Promise<Response> {}
}
```
