---
created: 2026-12-28
updated: 2026-12-28
---

# Changing A Photo In Immich

Step 3. Each request names its missing permission on a 403, as AlbumWriter does. On a 400, EditRepository.replace throws "Immich refused the crop: REASON".

```typescript
// src/immich/assets/edit-repository.ts
export class EditRepository {
  constructor(private readonly sender: ImmichRequestSender) {}
  /** GET /api/assets/ID/edits, in the order Immich applies them. */
  read(photoId: string): Promise<PhotoEdit[]> {}
  /** PUT /api/assets/ID/edits, or DELETE for no edits. */
  replace(photoId: string, edits: readonly PhotoEdit[]): Promise<void> {}
}
```

Step 4.

```typescript
// src/immich/assets/asset-uploader.ts
export interface NewAsset {
  fileName: string
  jpeg: Uint8Array
  takenAt: string
  isFavourite: boolean
}

export class AssetUploader {
  constructor(private readonly sender: ImmichRequestSender) {}
  /** POST /api/assets. Returns its ID, and throws an ImmichError when Immich calls it a duplicate. */
  upload(asset: NewAsset): Promise<string> {}
}
```

The form holds assetData, fileCreatedAt and fileModifiedAt, both takenAt, and isFavorite as "true" or "false".

```typescript
// src/immich/image-reader.ts
class ImageReader {
  /** Null when Immich has no full-size picture of the whole photo. Gives ImmichRequestSender.fetchImage a signal that never aborts. */
  readWholePicture(photoId: string, isEdited: boolean): Promise<ArrayBuffer | null> {} // new
}
```

```typescript
// src/immich/archive-repository.ts
class ArchiveRepository {
  /** Archives it and takes its favourite off, both or neither. */
  retire(photoId: string): Promise<void> {} // new
  /** Undoes retire. */
  reinstate(photoId: string, isFavourite: boolean): Promise<void> {} // new
}
```

```typescript
// src/immich/albums/album-reader.ts
class AlbumReader {
  /** The albums a photo is in that this user may add to. GET /api/albums?assetId=ID. */
  listAddableOf(photoId: string, userId: string): Promise<NamedAlbum[]> {} // new
}
```
