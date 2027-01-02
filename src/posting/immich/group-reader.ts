import { ConcurrencyLimiter } from '../../shared/concurrency'
import { type AlbumReader, type AssetSearcher, ScopeFilter } from '../../shared/immich'
import type { TagPattern } from '../rules'
import { AlbumSorter } from './album-sorter'
import type { AlbumGroups } from './models/album-groups'
import type { PostTag } from './models/post-tag'
import { type AlbumAsset, TaggedAssets } from './models/tagged-assets'
import type { PostTagReader } from './post-tag-reader'

const SEARCHES_AT_ONCE = 4

/**
 * Reads an album's groups, stray tags and photos from Immich.
 *
 * Externals:
 * - Immich API: reads
 */
export class GroupReader {
  constructor(
    private readonly tagReader: PostTagReader,
    private readonly searcher: AssetSearcher,
    private readonly pattern: TagPattern,
    private readonly albums: AlbumReader,
  ) {}

  /** Groups with a photo or a video in the album, and the stray tags, each by tag name. Every photo too. */
  async readGroups(albumId: string): Promise<AlbumGroups> {
    const limiter = new ConcurrencyLimiter(SEARCHES_AT_ONCE)
    const tags = await this.tagReader.readTags()
    const found = await Promise.all(
      tags.map((tag) => limiter.run(() => this.searchTag(albumId, tag))),
    )
    const photos = await this.albums.readPhotos(albumId)
    return new AlbumSorter(found, this.pattern).sort(photos.filter(({ isVideo }) => !isVideo))
  }

  private async searchTag(albumId: string, tag: PostTag): Promise<TaggedAssets> {
    const filter = { ...ScopeFilter.build(albumId), tagIds: { any: [tag.id] } }
    return new TaggedAssets(tag, await this.searcher.findAssets<AlbumAsset>(filter, true))
  }
}
