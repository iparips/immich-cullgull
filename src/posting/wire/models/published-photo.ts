import type { Photo } from '../../../shared/wire/models/photo'

export interface PublishedPhoto {
  photo: Photo
  /** ISO time of the newest post that held it. */
  publishedAt: string
}
