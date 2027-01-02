import type { GroupTagger } from '../immich'
import { PostingRefusal } from '../models/posting-refusal'
import type { GroupName } from '../wire/models/grouping'
import type { AlbumImporter } from './album-importer'
import type { GroupingChecker } from './grouping-checker'
import { GroupChange } from './models/group-change'
import type { PostRepository } from './post-repository'

/**
 * Changes a group by its tag in Immich, then reads the album again.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Posting database: reads, writes
 */
export class GroupChanger {
  constructor(
    private readonly checker: GroupingChecker,
    private readonly posts: PostRepository,
    private readonly tagger: GroupTagger,
    private readonly importer: AlbumImporter,
  ) {}

  async makeGroup(name: GroupName, assetIds: readonly string[]): Promise<GroupChange> {
    const tagName = this.checker.checkNewGroup(name.slug.trim(), assetIds)
    // Before Immich is asked, and not listed until a photo is found with the tag.
    const postId = this.posts.savePost(tagName, name.title.trim() || null)
    const outcome = await this.importer.importAfter(() => this.tagger.tag(tagName, assetIds))
    return new GroupChange(postId, outcome)
  }

  async addPhotos(postId: number, assetIds: readonly string[]): Promise<GroupChange> {
    const { tagName } = this.checker.checkAdding(postId, assetIds)
    const outcome = await this.importer.importAfter(() => this.tagger.tag(tagName, assetIds))
    return new GroupChange(postId, outcome)
  }

  /** Takes the group's own tag off those photos. Throws PostingRefusal for a post never made. */
  async undoGrouping(postId: number, assetIds: readonly string[]): Promise<GroupChange> {
    const post = this.posts.findPost(postId)
    if (post === null) throw PostingRefusal.notHere()
    const outcome = await this.importer.importAfter(() => this.tagger.untag(post.tagName, assetIds))
    return new GroupChange(postId, outcome)
  }

  async takeOut(postId: number, assetIds: readonly string[]): Promise<GroupChange> {
    const { tagName } = this.checker.checkTakingOut(postId, assetIds)
    const outcome = await this.importer.importAfter(() =>
      this.tagger.untagWithTagsBelow(tagName, assetIds),
    )
    return new GroupChange(postId, outcome)
  }
}
