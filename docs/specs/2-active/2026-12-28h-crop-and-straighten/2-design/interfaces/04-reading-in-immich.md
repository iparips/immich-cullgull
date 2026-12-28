---
created: 2026-12-28
updated: 2026-12-28
---

# Reading A Photo In Immich

The new files go in src/immich/assets, since src/immich nears ten files. src/immich/index.ts exports AssetReader, AssetUploader and EditRepository.

## Errors And Requests

Step 3, the reason. ImmichRequestSender reads it from the message in Immich's answer, which can be a text or a list. Every other site that builds an ImmichError leaves it out: TagRepository, AlbumWriter and the unreachable case.

```typescript
// src/immich/immich-error.ts
class ImmichError extends Error {
  constructor(message: string, readonly status: number | null, readonly reason: string | null = null) {} // gains reason
  /** Says what a status means for this request, such as the permission that a 403 lacks. */
  static throwExplained(error: unknown, messages: Record<number, string>): never {} // moved out of AlbumWriter
}
```

```typescript
// src/immich/immich-request-sender.ts
class ImmichRequestSender {
  /** fetch adds the content type, which names the form's boundary. */
  sendForm<T>(path: string, form: FormData): Promise<T> {} // new, step 4
}
```

## Reading A Photo

Step 1 for PhotoBuilder, which takes AssetSearcher.buildPhoto as it is and adds pictureVersion. AssetSearcher then calls it. FoundAsset moves with it, and gains updatedAt.

```typescript
// src/immich/assets/photo-builder.ts
export interface FoundAsset { updatedAt: string /* and the fields it has today */ }

export class PhotoBuilder {
  static build(asset: FoundAsset): Photo {}
}
```

Step 3 for AssetReader. The exif and tags are used from step 4, and join it then.

```typescript
// src/immich/models/asset-details.ts
/** As Immich shows them, with the changes made there. */
export interface AssetExif {
  make: string | null
  model: string | null
  lensModel: string | null
  fNumber: number | null
  focalLength: number | null
  iso: number | null
  exposureTime: string | null
  latitude: number | null
  longitude: number | null
  description: string | null
  rating: number | null
  /** Null when Immich does not know it. */
  timeZone: string | null
}

export interface AssetDetails {
  photo: Photo
  /** Before any edit, upright as its file says. Null when Immich could not read it. */
  wholeSize: PictureSize | null
  updatedAt: string
  isLivePhoto: boolean
  isArchived: boolean
  /** False until Immich has read the file and drawn its pictures. */
  isReady: boolean
  ownerId: string
  /** An animation, a drawing or a 360 degree photo. */
  isUncroppable: boolean
  /** The local time where it was taken, written as if it were UTC. */
  localTakenAt: string
  exif: AssetExif
  /** With their parents, such as places/coast. */
  tags: readonly string[]
}
```

```typescript
// src/immich/assets/asset-reader.ts
export class AssetReader {
  constructor(private readonly sender: ImmichRequestSender) {}
  /** GET /api/assets/ID. */
  read(photoId: string): Promise<AssetDetails> {}
}
```

- wholeSize comes from exifImageWidth and exifImageHeight, swapped when the orientation is 5, 6, 7, 8, 90 or -90, as Immich does.
- isReady is true once thumbhash is set. Immich reads the details and tags first, and only then draws the pictures and sets it.
- isUncroppable is true for the types image/gif and image/svg+xml, and for the projection EQUIRECTANGULAR.
