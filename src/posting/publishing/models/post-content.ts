import type { ServerLimits } from '../../pixelfed/models/server-limits'
import { PostChecker } from '../../rules'
import type { GroupView } from '../../wire/models/posts-view'
import { ContentPhoto } from './content-photo'

/** What goes to Pixelfed: the caption, and the photos that go, in order. */
export class PostContent {
  constructor(
    readonly caption: string,
    readonly photos: readonly ContentPhoto[],
  ) {}

  /** Without the photos past the server's limit. */
  static buildFrom(group: GroupView, limits: ServerLimits): PostContent {
    const photos = new PostChecker(limits).listSentPhotos(group)
    return new PostContent(
      group.caption,
      photos.map(
        ({ assetId, altText, preparedKey }) => new ContentPhoto(assetId, altText, preparedKey),
      ),
    )
  }

  /** The same pictures in the same order, whatever the text. */
  hasPhotosOf({ photos }: PostContent): boolean {
    return (
      this.photos.length === photos.length &&
      this.photos.every((photo, index) => photo.hasPictureOf(photos[index]))
    )
  }

  isSameAs(other: PostContent): boolean {
    return (
      this.caption === other.caption &&
      this.hasPhotosOf(other) &&
      this.photos.every(({ altText }, index) => altText === other.photos[index].altText)
    )
  }
}
