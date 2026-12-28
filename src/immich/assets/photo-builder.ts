import type { Photo } from '../../wire/models/photo'

export interface FoundAsset {
  id: string
  originalFileName: string
  fileCreatedAt: string
  updatedAt: string
  width: number | null
  height: number | null
  type: string
  thumbhash: string | null
  isEdited: boolean
  isFavorite: boolean
  /** Left out unless withExif asks for it. */
  exifInfo?: { fileSizeInByte: number | null; make: string | null; model: string | null }
}

export class PhotoBuilder {
  static build(asset: FoundAsset): Photo {
    return {
      id: asset.id,
      fileName: asset.originalFileName,
      takenAt: asset.fileCreatedAt,
      // Immich has no size for a file it could not read. A square keeps the layout sums finite.
      width: asset.width ?? 1,
      height: asset.height ?? 1,
      fileSizeBytes: asset.exifInfo?.fileSizeInByte ?? null,
      hasCameraDetails: Boolean(asset.exifInfo?.make || asset.exifInfo?.model),
      thumbhash: asset.thumbhash,
      isVideo: asset.type === 'VIDEO',
      isEdited: asset.isEdited,
      isFavourite: asset.isFavorite,
      pictureVersion: asset.isEdited ? asset.updatedAt : null,
    }
  }
}
