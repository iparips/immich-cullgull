export interface GroupPhotoView {
  assetId: string
  fileName: string
  /** Full names of the tags that put it in another group too, or lie under this one's. */
  otherTags: readonly string[]
  altText: string
  preparedKey: string
}

export interface GroupView {
  postId: number
  /** Such as 2026-12/lisbon-trams. */
  name: string
  /** Such as cullgull/2026-12/lisbon-trams. */
  tagName: string
  caption: string
  /** In the order they go. */
  photos: readonly GroupPhotoView[]
  videoCount: number
}
