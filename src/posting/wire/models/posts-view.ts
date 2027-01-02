import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { Photo } from '../../../shared/wire/models/photo'
import type { StrayTag } from '../../immich/models/stray-tag'
import type { ServerLimits } from '../../pixelfed/models/server-limits'
import type { DeliveryView } from './delivery-view'
import type { EarlierPostView } from './earlier-post-view'
import type { MistralView } from './mistral-view'
import type { PublishedPhoto } from './published-photo'
import type { PublishedPostView } from './published-post-view'
import type { QueueView } from './queue-view'
import type { SuggestionView } from './suggestion-view'

export interface GroupPhotoView {
  assetId: string
  fileName: string
  /** Full names of the tags that put it in another group too, or lie under this one's. */
  otherTags: readonly string[]
  altText: string
  preparedKey: string
  /** Newest first. */
  earlierPosts: readonly EarlierPostView[]
  /** Whether its alt text is Mistral's, and not reviewed. */
  isSuggested: boolean
}

export interface GroupView {
  postId: number
  /** Such as 2026-12/lisbon-trams. */
  name: string
  /** Such as cullgull/2026-12/lisbon-trams. */
  tagName: string
  /** Null when the group shows its name instead. */
  title: string | null
  caption: string
  /** In the order they go. */
  photos: readonly GroupPhotoView[]
  videoCount: number
  /** Null when it was never sent. */
  delivery: DeliveryView | null
  /** Null for a new group: never opened, and Mistral was not asked. */
  suggestion: SuggestionView | null
}

export interface PostsView {
  album: NamedAlbum | null
  /** An ISO time. */
  readAt: string | null
  /** Null until an account has been connected. */
  limits: ServerLimits | null
  /** The queued ones too. */
  groups: readonly GroupView[]
  /** In no group and never published, oldest first. Empty without limits, as groups is. */
  loosePhotos: readonly Photo[]
  /** In no group and published before, oldest first. Empty without limits. */
  publishedPhotos: readonly PublishedPhoto[]
  strayTags: readonly StrayTag[]
  /** What the page tells the user to tag photos like. */
  tagPattern: { shape: string; example: string }
  /** Set by a refresh that could not read the server's limits. */
  limitsWarning: string | null
  /** The published posts, newest first. Empty without limits, as groups is. */
  history: readonly PublishedPostView[]
  mistral: MistralView
  queue: QueueView
}
