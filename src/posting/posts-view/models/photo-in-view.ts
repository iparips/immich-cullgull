import type { FoundPhoto } from '../../immich/models/found-photo'

/** What answering with a picture needs. */
export interface PhotoInView {
  readonly found: FoundPhoto
  readonly groupName: string
  /** In its group, from 1. */
  readonly position: number
  readonly maxBytes: number
}
