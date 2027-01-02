import type { AccountRepository } from '../accounts'
import type { PixelfedAccount } from '../accounts/models/pixelfed-account'
import type { DeliveryRepository } from '../deliveries'
import type { GroupStores, LoosePhotoReader } from '../groups'
import { PhotoRecipe } from '../photos'
import { ServerAddress } from '../pixelfed'
import type { ServerLimits } from '../pixelfed/models/server-limits'
import type { QueueViewReader } from '../queue'
import type { TagPattern } from '../rules'
import type { SuggestionSettings } from '../settings'
import type { SuggestionRepository } from '../suggestions'
import type { PostsView } from '../wire/models/posts-view'
import { GroupViewBuilder } from './group-view-builder'
import { HistoryBuilder } from './history-builder'
import type { PhotoInView } from './models/photo-in-view'
import { PostSorter } from './post-sorter'

type AlbumField = 'album' | 'readAt' | 'strayTags'

const NO_GROUPS = {
  limits: null,
  limitsWarning: null,
  groups: [],
  loosePhotos: [],
  publishedPhotos: [],
  history: [],
}

export interface ViewStores extends GroupStores {
  deliveries: DeliveryRepository
  suggestions: SuggestionRepository
  suggestionSettings: SuggestionSettings
  queueView: QueueViewReader
}

/**
 * Gathers what the page shows, from what the last refresh saved.
 *
 * Externals:
 * - Posting database: reads
 */
export class PostsViewReader {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly stores: ViewStores,
    private readonly pattern: TagPattern,
    private readonly loosePhotos: LoosePhotoReader,
  ) {}

  /** No groups, no photos and no history without limits. With areLimitsOld, limitsWarning names the account's host. */
  read(areLimitsOld = false): PostsView {
    const { shape, example } = this.pattern
    return {
      ...this.readAlbum(),
      ...this.readGroups(areLimitsOld),
      tagPattern: { shape, example },
      mistral: this.stores.suggestionSettings.read(),
      queue: this.stores.queueView.read(),
    }
  }

  /** Null when no photo in view has that key. */
  findPhoto(preparedKey: string): PhotoInView | null {
    return this.listPhotos().get(preparedKey) ?? null
  }

  /** The keys of every photo in view. */
  listKeys(): Set<string> {
    return new Set(this.listPhotos().keys())
  }

  /** By key. A photo in two groups has one key, and goes by the first. */
  private listPhotos(): Map<string, PhotoInView> {
    const maxBytes = this.accounts.find()?.limits.maxPhotoBytes
    if (maxBytes === undefined) return new Map()
    const posts = this.sortPosts().listUnpublished()
    const photos = posts.flatMap(({ post: { tagName, photos: postPhotos } }) =>
      postPhotos.map(({ found }, index) => ({
        found,
        groupName: this.pattern.getShortName(tagName),
        position: index + 1,
        maxBytes,
      })),
    )
    return new Map(
      photos.reverse().map((photo) => [PhotoRecipe.buildKey(photo.found, maxBytes), photo]),
    )
  }

  private readAlbum(): Pick<PostsView, AlbumField> {
    return this.stores.choices.find() ?? { album: null, readAt: null, strayTags: [] }
  }

  private readGroups(
    areLimitsOld: boolean,
  ): Omit<PostsView, AlbumField | 'tagPattern' | 'mistral' | 'queue'> {
    const account = this.accounts.find()
    if (account === null) return NO_GROUPS
    const { limits } = account
    const limitsWarning = areLimitsOld ? PostsViewReader.warnOfOldLimits(account) : null
    return {
      limits,
      limitsWarning,
      loosePhotos: this.loosePhotos.listPhotos(),
      publishedPhotos: this.loosePhotos.listPublished(),
      ...this.readPosts(limits),
    }
  }

  private readPosts(limits: ServerLimits): Pick<PostsView, 'groups' | 'history'> {
    const sorter = this.sortPosts()
    const published = sorter.listPublished()
    const suggestions = new Map(
      this.stores.suggestions
        .listSuggestions()
        .map((suggestion) => [suggestion.postId, suggestion]),
    )
    const groupBuilder = new GroupViewBuilder(this.pattern, limits, published, suggestions)
    const historyBuilder = new HistoryBuilder(this.pattern)
    return {
      groups: sorter.listUnpublished().map((post) => groupBuilder.build(post)),
      history: published.map((post) => historyBuilder.build(post)),
    }
  }

  /** A post that was sent counts even when the album holds nothing of it any more. */
  private sortPosts(): PostSorter {
    const { posts, deliveries } = this.stores
    const inAlbum = posts.listPosts()
    const idsInAlbum = new Set(inAlbum.map(({ id }) => id))
    const sent = deliveries.listDeliveries()
    const others = sent
      .filter(({ postId }) => !idsInAlbum.has(postId))
      .map(({ postId }) => posts.findPost(postId))
      .filter((post) => post !== null)
    return new PostSorter([...inAlbum, ...others], sent, this.pattern)
  }

  private static warnOfOldLimits({ server }: PixelfedAccount): string {
    const host = ServerAddress.getHost(server)
    return `Could not read the limits of ${host}. The ones shown are from an earlier refresh.`
  }
}
