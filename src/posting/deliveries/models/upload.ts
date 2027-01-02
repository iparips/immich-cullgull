/** An interface, since ESLint allows a constructor four parameters. */
export interface NewUpload {
  /** In the post, from 1. */
  readonly position: number
  readonly assetId: string
  /** Whether the photo was edited in Immich when it was sent. */
  readonly isEdited: boolean
  readonly altText: string
  readonly mediaId: string
}

export interface Upload extends NewUpload {
  /** An ISO time. */
  readonly uploadedAt: string
}
