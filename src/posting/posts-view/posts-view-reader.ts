import type { AccountRepository } from '../accounts'
import type { PixelfedAccount } from '../accounts/models/pixelfed-account'
import type { GroupStores, LoosePhotoReader } from '../groups'
import type { Post } from '../groups/models/post'
import { PhotoRecipe } from '../photos'
import { ServerAddress } from '../pixelfed'
import type { TagPattern } from '../rules'
import type { GroupView, PostsView } from '../wire/models/posts-view'
import type { PhotoInView } from './models/photo-in-view'

/**
 * Gathers what the page shows, from what the last refresh saved.
 *
 * Externals:
 * - Posting database: reads
 */
export class PostsViewReader {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly stores: GroupStores,
    private readonly pattern: TagPattern,
    private readonly loosePhotos: LoosePhotoReader,
  ) {}

  /** No groups and no loose photos without limits. With areLimitsOld, limitsWarning names the account's host. */
  read(areLimitsOld = false): PostsView {
    const { shape, example } = this.pattern
    return {
      ...this.readAlbum(),
      ...this.readGroups(areLimitsOld),
      tagPattern: { shape, example },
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
    const photos = this.stores.posts.listPosts().flatMap(({ tagName, photos: postPhotos }) =>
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

  private readAlbum(): Pick<PostsView, 'album' | 'readAt' | 'strayTags'> {
    return this.stores.choices.find() ?? { album: null, readAt: null, strayTags: [] }
  }

  private readGroups(
    areLimitsOld: boolean,
  ): Pick<PostsView, 'limits' | 'groups' | 'loosePhotos' | 'limitsWarning'> {
    const account = this.accounts.find()
    if (account === null) return { limits: null, groups: [], loosePhotos: [], limitsWarning: null }
    const { limits } = account
    const posts = this.stores.posts.listPosts()
    const groups = posts.map((post) => this.buildGroup(post, limits.maxPhotoBytes))
    const limitsWarning = areLimitsOld ? PostsViewReader.warnOfOldLimits(account) : null
    return { limits, groups, loosePhotos: this.loosePhotos.listPhotos(), limitsWarning }
  }

  private buildGroup(post: Post, maxBytes: number): GroupView {
    const { id, tagName, title, caption, videoCount } = post
    const name = this.pattern.getShortName(tagName)
    const photos = post.photos.map(({ found, altText }) => ({
      assetId: found.assetId,
      fileName: found.fileName,
      otherTags: found.otherTags,
      altText,
      preparedKey: PhotoRecipe.buildKey(found, maxBytes),
    }))
    return { postId: id, name, tagName, title, caption, photos, videoCount }
  }

  private static warnOfOldLimits({ server }: PixelfedAccount): string {
    const host = ServerAddress.getHost(server)
    return `Could not read the limits of ${host}. The ones shown are from an earlier refresh.`
  }
}
