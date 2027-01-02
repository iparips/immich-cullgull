import type { Post } from '../groups/models/post'

/** Which pictures a group held when it was approved, in no order. */
export class ApprovedPhotos {
  constructor(
    /** The picture version by asset ID. */
    readonly versions: Readonly<Record<string, string>>,
  ) {}

  static buildFrom({ photos }: Post): ApprovedPhotos {
    return new ApprovedPhotos(
      Object.fromEntries(photos.map(({ found }) => [found.assetId, found.pictureVersion])),
    )
  }

  /** In the words the page shows. Null when they are the same pictures. */
  describeChange(now: ApprovedPhotos): string | null {
    const nowIds = Object.keys(now.versions)
    if (nowIds.length === 0) return 'None of its photos is in the album now.'
    const ids = Object.keys(this.versions)
    const isEdited = (id: string) => id in now.versions && now.versions[id] !== this.versions[id]
    const changes = [
      nowIds.some((id) => !(id in this.versions)) ? ['A photo joined it.'] : [],
      ids.some((id) => !(id in now.versions)) ? ['A photo left it.'] : [],
      ids.some(isEdited) ? ['A photo was edited.'] : [],
    ].flat()
    return changes.length > 1 ? 'Its photos changed.' : (changes[0] ?? null)
  }
}
