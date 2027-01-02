import type { PostPhoto } from '../groups/models/post-photo'
import { PhotoRecipe } from '../photos'
import type { ServerLimits } from '../pixelfed/models/server-limits'
import { PostChecker, type TagPattern } from '../rules'
import type { Suggestion } from '../suggestions/models/suggestion'
import type { EarlierPostView } from '../wire/models/earlier-post-view'
import type { GroupPhotoView, GroupView } from '../wire/models/posts-view'
import { DeliveryViewBuilder } from './delivery-view-builder'
import type { PublishedPost } from './models/published-post'
import type { UnpublishedPost } from './models/unpublished-post'
import { SuggestionViewBuilder } from './suggestion-view-builder'

export class GroupViewBuilder {
  constructor(
    private readonly pattern: TagPattern,
    private readonly limits: ServerLimits,
    /** Newest first. */
    private readonly published: readonly PublishedPost[],
    /** By post ID. A new post has none. */
    private readonly suggestions: ReadonlyMap<number, Suggestion>,
  ) {}

  build({ post, delivery }: UnpublishedPost): GroupView {
    const { id, tagName, title, caption, videoCount } = post
    const name = this.pattern.getShortName(tagName)
    const suggestion = this.suggestions.get(id) ?? null
    const photos = post.photos.map((photo) => this.buildPhoto(photo, suggestion))
    const views = {
      delivery: DeliveryViewBuilder.build(delivery),
      suggestion: SuggestionViewBuilder.build(this.listSentIds(photos), suggestion),
    }
    return { postId: id, name, tagName, title, caption, photos, videoCount, ...views }
  }

  private listSentIds(photos: readonly GroupPhotoView[]): string[] {
    return new PostChecker(this.limits).listSentPhotos({ photos }).map(({ assetId }) => assetId)
  }

  private buildPhoto({ found, altText }: PostPhoto, suggestion: Suggestion | null): GroupPhotoView {
    return {
      assetId: found.assetId,
      fileName: found.fileName,
      otherTags: found.otherTags,
      altText,
      preparedKey: PhotoRecipe.buildKey(found, this.limits.maxPhotoBytes),
      earlierPosts: this.listEarlierPosts(found.assetId),
      isSuggested: SuggestionViewBuilder.isSuggested(suggestion, found.assetId),
    }
  }

  /** A post made from another account counts too, since its link still works. */
  private listEarlierPosts(assetId: string): EarlierPostView[] {
    return this.published
      .filter(({ attempt }) => attempt.uploads.some((upload) => upload.assetId === assetId))
      .map(({ publishedAt, link }) => ({ publishedAt, link }))
  }
}
