---
created: 2026-12-28
updated: 2026-12-28
---

# Session Interfaces

src/page/session holds ten files, the most a package may, and its moves folder nine. So two folders are split off first: src/page/session/albums and src/page/session/undo. [The build order](../6-tasks.md) lists what moves.

## The Page's Requests

```typescript
// src/page-api/page-api.ts
export class PageApi {
  readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {} // renamed from readOtherAlbumNames
  removeFromAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumChangeOutcome> {} // new
  putBackInAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumChangeOutcome> {} // new
}
```

## The Session

```typescript
// src/page/session/cull-session.ts
export interface SessionContents {
  /** Null while still being read, or when it could not be. */
  otherAlbums: OtherAlbumsByPhoto | null // replaces otherAlbumNames
  hasOtherAlbumsFailed: boolean // new
  /** By album ID, each album with a request under way. Another change to it is ignored meanwhile. */
  changingAlbums: ReadonlyMap<string, 'adding' | 'removing'> // new
  /** True while photos move, or move back, those of the open album included. Every change is ignored meanwhile, but for those to other albums. */
  isMoving: boolean // comment changes
}

export interface CullSession extends SessionContents {
  /** Takes back the latest cull, delete, archive or removal from an album. */
  undo(): Promise<void> // comment changes
  /** Returns the photos that came out, which are those to put back. */
  removeFromAlbum(photoIds: readonly string[], album: NamedAlbum): Promise<readonly string[]> // new
  /** Puts back photos taken out before, and takes them off the undo button. */
  putBackInAlbum(photoIds: readonly string[], album: NamedAlbum): Promise<void> // new
}
```

```typescript
// src/page/session/cull-session-repository.ts
export class CullSessionRepository {
  /** Applies the changes made while these were being read. */
  setOtherAlbums(otherAlbums: OtherAlbumsByPhoto): void {} // replaces setOtherAlbumNames
  /** Shows once the other albums are read, if they are not yet. */
  applyAlbumChange(change: AlbumChange): void {} // replaces addAlbumName
  startAlbum(albumId: string, kind: 'adding' | 'removing'): void {} // new, also clears the message
  finishAlbum(albumId: string): void {} // new
}
```

SessionOpener sets hasOtherAlbumsFailed when the read fails. NOTHING_READ_YET and aCullSession start with false and an empty map.

## Changing Albums

```typescript
// src/page/session/albums/album-change.ts, replaces added-albums.ts
/** Photos that are now in an album, or now out of it. */
export class AlbumChange { // new
  constructor(album: NamedAlbum, photoIds: readonly string[], isIn: boolean) {}
  /** A photo it does not change keeps its very same list, so that its card is not drawn again. */
  applyTo(otherAlbums: OtherAlbumsByPhoto): OtherAlbumsByPhoto {}
}
```

```typescript
// src/page/session/albums/album-change-blocker.ts
export class AlbumChangeBlocker { // new
  static isBlocked(contents: SessionContents, albumId: string, isOpenAlbum: boolean): boolean {}
}
```

```typescript
// src/page/session/albums/photo-refusals.ts
export class PhotoRefusals { // new, takes describeRefusal from AlbumAddReport
  /** notAllowed says what no_permission means here, such as "gone or not yours to share". */
  static describe(refusal: PhotoRefusal, notAllowed: string): string {}
}
```

```typescript
// src/page/session/albums/album-removal-report.ts
export class AlbumRemovalReport { // new
  static describeRemoval(albumName: string, outcome: AlbumChangeOutcome, askedCount: number): string {}
  static describePutBack(albumName: string, outcome: AlbumChangeOutcome, askedCount: number): string {}
}
```

```typescript
// src/page/session/albums/session-album-remover.ts
export class SessionAlbumRemover { // new
  constructor(api: PageApi, openAlbumId: string, sessionRepository: CullSessionRepository, albumReloader: AlbumReloader) {}
  /** Returns the photos that came out. None when it is blocked, refused or not answered. */
  remove(photoIds: readonly string[], album: NamedAlbum): Promise<readonly string[]> {}
  putBack(photoIds: readonly string[], album: NamedAlbum): Promise<void> {}
}
```

SessionAlbumAdder keeps its constructor. SessionAlbumAdder.addToAlbum now does nothing when AlbumChangeBlocker blocks the album, and holds it in changingAlbums while it runs. SessionAlbumAdder.addToNewAlbum has no ID to hold.
