import type { FoundPhoto } from '../../immich/models/found-photo'
import type { ContentPhoto } from './content-photo'

export class PlannedPhoto {
  constructor(
    readonly content: ContentPhoto,
    readonly found: FoundPhoto,
    /** The most the server takes. */
    readonly maxBytes: number,
  ) {}
}
