---
created: 2026-12-28
updated: 2026-12-28
---

# Levelling Types

src/levelling (new) runs in Bun and is the only package that imports sharp. Its index exports LevelledFile, the class that does it all, and the type LevelledPhoto. Step 4.

```typescript
// src/levelling/photo-leveller.ts
export interface LevelRequest {
  picture: ArrayBuffer
  /** What the frame's pixels count in, before the turn. */
  wholeSize: PictureSize
  turn: PhotoTurn
  frame: CropFrame
  xmp: string
}

export class PhotoLeveller {
  /** A JPEG of what the frame holds. */
  static level(request: LevelRequest): Promise<Uint8Array> {}
}
```

```typescript
// src/levelling/tilted-canvas.ts
/** The upright box around a tilted photo, which sharp cuts the frame out of. */
export class TiltedCanvas {
  constructor(photo: PictureSize, tilt: number) {}
  /** One pixel smaller on each side, so that no blended edge shows. */
  getArea(frame: CropFrame): PixelArea {}
}
```

```typescript
// src/levelling/details-xmp.ts
export class DetailsXmp {
  /** The ID makes each file unique. */
  static build(details: AssetDetails, tags: readonly string[], instanceId: string): string {}
}
```

```typescript
// src/levelling/cropped-name.ts
export class CroppedName {
  static build(fileName: string): string {}
}
```

```typescript
// src/levelling/levelled-file.ts
export interface LevelledPhoto { fileName: string; jpeg: Uint8Array }

export class LevelledFile {
  /** Leaves these tags out of the file. */
  static make(details: AssetDetails, level: Omit<LevelRequest, 'xmp'>, omittedTags: readonly string[]): Promise<LevelledPhoto> {}
}
```

## PhotoLeveller.level

```text
upright = sharp(picture).autoOrient(), with its size
factor = upright width / wholeSize width
frame = request.frame.scale(factor)
turned size = turn.turnSize(upright size)
mirror when turn.isMirrored, then rotate(turn.degrees + frame.tilt), then extract TiltedCanvas.getArea(frame)
flatten on white, keepIccProfile, withXmp, jpeg quality 95 with chroma 4:4:4
```

## TiltedCanvas.getArea

```text
canvas width = round(W * |cos t| + H * |sin t|), and height = round(W * |sin t| + H * |cos t|)
offset = the frame's centre less the photo's centre, turned by t
width = floor(frame width) - 2, height = floor(frame height) - 2, each at least 1
x = floor(canvas width / 2 + offset x - width / 2), and y in the same way, both held within the canvas
```

The canvas sizes matched those of sharp in every trial.

## DetailsXmp.build

One rdf:Description, leaving out every value that is null or empty, with text escaped for XML:

| Detail          | XMP property                                                 |
|-----------------|--------------------------------------------------------------|
| Date            | exif:DateTimeOriginal, such as 2024-03-09T18:21:07.123+11:00 |
| Place           | exif:GPSLatitude and exif:GPSLongitude, as signed decimals   |
| Camera and lens | tiff:Make, tiff:Model and exifEX:LensModel                   |
| Exposure        | exif:FNumber, exif:FocalLength, exif:ExposureTime            |
| ISO             | exif:ISOSpeedRatings, a rdf:Seq of one                       |
| Rating          | xmp:Rating                                                   |
| Description     | dc:description, a rdf:Alt of one in x-default                |
| Tags            | digiKam:TagsList, a rdf:Seq                                  |
| The file's ID   | xmpMM:InstanceID, as uuid:ID                                 |

The date is localTakenAt. Its offset is localTakenAt less Photo.takenAt, or left out when AssetExif.timeZone is null.

## CroppedName.build

The ending becomes .jpg. The rest gains the constant suffix "-cropped", or "-cropped-2" when it ends in that already, and a number at the end of it goes up by one.
