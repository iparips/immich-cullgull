import type { FoundPhoto } from '../../immich/models/found-photo'

export class PostPhoto {
  constructor(
    readonly found: FoundPhoto,
    readonly altText: string,
  ) {}
}
