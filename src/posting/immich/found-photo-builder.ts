import type { CameraDetails } from './models/camera-details'
import type { FoundPhoto } from './models/found-photo'
import type { AlbumAsset } from './models/tagged-assets'

const NO_THUMBHASH = 'none'

export class FoundPhotoBuilder {
  static build(asset: AlbumAsset, otherTags: readonly string[]): FoundPhoto {
    return {
      assetId: asset.id,
      fileName: asset.originalFileName,
      isEdited: asset.isEdited,
      pictureVersion: FoundPhotoBuilder.buildVersion(asset),
      camera: FoundPhotoBuilder.buildCamera(asset.exifInfo),
      otherTags,
    }
  }

  /** The thumbhash alone may stay the same after a small change to the crop. */
  private static buildVersion({ thumbhash, isEdited, updatedAt }: AlbumAsset): string {
    const version = thumbhash ?? NO_THUMBHASH
    return isEdited ? `${version} ${updatedAt}` : version
  }

  private static buildCamera(exif: Partial<CameraDetails> = {}): CameraDetails {
    return {
      make: exif.make ?? null,
      model: exif.model ?? null,
      lensModel: exif.lensModel ?? null,
      fNumber: exif.fNumber ?? null,
      exposureTime: exif.exposureTime ?? null,
      iso: exif.iso ?? null,
      focalLength: exif.focalLength ?? null,
    }
  }
}
