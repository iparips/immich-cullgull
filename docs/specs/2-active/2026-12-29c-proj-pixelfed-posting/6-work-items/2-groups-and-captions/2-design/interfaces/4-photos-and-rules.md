---
created: 2026-12-29
updated: 2027-01-01
---

# Interfaces: Photos and Rules

## Photos

src/posting/photos/, which runs in Bun.

```typescript
export class CameraExif { // camera-exif.ts
  /** For sharp's withExif. Null when Immich knows none of the six details. */
  static build(camera: CameraDetails): Exif | null {}
}
export class PhotoRecipe { // photo-recipe.ts
  /** 64 hexadecimal characters. RECIPE_VERSION, 1, is part of it, and rises when the preparing changes. */
  static buildKey(photo: FoundPhoto, maxBytes: number): string {}
}
export class PhotoPreparer { // photo-preparer.ts
  constructor(private readonly imageReader: ImageReader) {}
  /** Throws PostingRefusal when quality 60 is still over maxBytes, and ImmichError when there is no preview. */
  prepare(photo: FoundPhoto, maxBytes: number): Promise<Buffer> {}
}
export class PreparedPhotoRepository { // prepared-photo-repository.ts
  constructor(private readonly folder: string) {}
  read(key: string): Promise<Buffer | null> {}
  /** Makes the folder if missing. Writes beside the name, then renames, so that no half-written file has a key. */
  save(key: string, bytes: Buffer): Promise<void> {}
  deleteAllBut(keys: ReadonlySet<string>): Promise<void> {}
}
export class PreparedPhotoReader { // prepared-photo-reader.ts
  constructor(preparer: PhotoPreparer, repository: PreparedPhotoRepository) {}
  /** From disk, or prepared and saved. Two at a time, through ConcurrencyLimiter. */
  read(photo: FoundPhoto, maxBytes: number): Promise<Buffer> {}
}
```

ImageReader.readImage (Shared) wants an AbortSignal, and PhotoPreparer gives it one that never fires. It words a 404 with ImmichError.throwExplained (Shared).

sharp's EXIF groups are IFD0 for Make and Model, and IFD2 for LensModel, FNumber, ExposureTime, ISOSpeedRatings and FocalLength. FNumber and FocalLength are written over 100, such as 280/100. ExposureTime is passed on when it is a fraction of whole numbers, written over 1,000 when it is a plain number, and left out otherwise.

## Rules

src/posting/rules/, which the page imports too, so it stays free of Bun. TagPattern (Posting, new), in [2-reading-immich.md](2-reading-immich.md#the-shape-of-a-tag), is here as well.

```typescript
export class CharacterCount { // character-count.ts
  static count(text: string): number {}
}
export class PostChecker { // post-checker.ts
  constructor(private readonly limits: ServerLimits) {}
  /** Messages, in the order of the table in 2-photos-and-text.md. Empty when the group may go. */
  findProblems(group: GroupView): string[] {}
  /** The first photos in order, as many as the server takes. */
  listSentPhotos(group: GroupView): readonly GroupPhotoView[] {}
  /** Whether Pixelfed would strip part of the caption as an HTML tag. */
  static looksLikeHtml(caption: string): boolean {}
}
```

The wording of each message goes to PostProblems in post-problems.ts, private to the package, as SignInMessages (Posting) does for a sign-in.
