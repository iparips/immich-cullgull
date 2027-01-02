import type { PostPhoto } from '../groups/models/post-photo'
import { PhotoRecipe } from '../photos'
import type { TagPattern } from '../rules'
import type { EarlierPostView } from '../wire/models/earlier-post-view'
import type { GroupPhotoView, GroupView } from '../wire/models/posts-view'
import { DeliveryViewBuilder } from './delivery-view-builder'
import type { PublishedPost } from './models/published-post'
import type { UnpublishedPost } from './models/unpublished-post'

export class GroupViewBuilder {
  constructor(
    private readonly pattern: TagPattern,
    private readonly maxBytes: number,
    /** Newest first. */
    private readonly published: readonly PublishedPost[],
  ) {}

  build({ post, delivery }: UnpublishedPost): GroupView {
    const { id, tagName, title, caption, videoCount } = post
    const name = this.pattern.getShortName(tagName)
    const photos = post.photos.map((photo) => this.buildPhoto(photo))
    const deliveryView = DeliveryViewBuilder.build(delivery)
    return { postId: id, name, tagName, title, caption, photos, videoCount, delivery: deliveryView }
  }

  private buildPhoto({ found, altText }: PostPhoto): GroupPhotoView {
    return {
      assetId: found.assetId,
      fileName: found.fileName,
      otherTags: found.otherTags,
      altText,
      preparedKey: PhotoRecipe.buildKey(found, this.maxBytes),
      earlierPosts: this.listEarlierPosts(found.assetId),
    }
  }

  /** A post made from another account counts too, since its link still works. */
  private listEarlierPosts(assetId: string): EarlierPostView[] {
    return this.published
      .filter(({ attempt }) => attempt.uploads.some((upload) => upload.assetId === assetId))
      .map(({ publishedAt, link }) => ({ publishedAt, link }))
  }
}
