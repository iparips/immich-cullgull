export interface Photo {
  id: string
  fileName: string
  /** Immich's fileCreatedAt, an exact moment. */
  takenAt: string
  /** Width and height are as displayed, after rotation and edits. */
  width: number
  height: number
  /** Of the original file. Null when Immich does not know it, or was not asked. */
  fileSizeBytes: number | null
  /** Whether the file names a camera. False too when Immich was not asked. Apps that strip it strip the time taken. */
  hasCameraDetails: boolean
  /** Immich's tiny summary of how the photo looks, in base64. Null until Immich has made it. */
  thumbhash: string | null
  isVideo: boolean
  isEdited: boolean
  isFavourite: boolean
  /** Changes whenever Immich redraws an edited photo. Null for an unedited one. */
  pictureVersion: string | null
}
