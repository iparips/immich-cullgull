export interface Photo {
  id: string
  fileName: string
  /** Immich's fileCreatedAt, an exact moment. */
  takenAt: string
  /** Width and height are as displayed, after rotation and edits. */
  width: number
  height: number
  isVideo: boolean
  isEdited: boolean
  isFavourite: boolean
}
