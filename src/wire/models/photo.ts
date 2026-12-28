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
  isVideo: boolean
  isEdited: boolean
  isFavourite: boolean
}
