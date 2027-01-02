import { ConcurrencyLimiter } from '../../../shared/concurrency'
import type { AlbumSummary, NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { OtherAlbumsByPhoto } from '../../wire/models/other-albums'
import { TIMELINE_ID } from '../../../shared/wire/models/timeline'
import {
  type AlbumReader,
  type AssetFilter,
  type AssetSearcher,
  ScopeFilter,
} from '../../../shared/immich'

const ALBUM_SEARCHES_AT_ONCE = 8

/**
 * Finds which other albums each photo of an album is in.
 *
 * Externals:
 * - Immich API: reads
 */
export class OtherAlbumsReader {
  constructor(
    private readonly albumReader: AlbumReader,
    private readonly searcher: AssetSearcher,
  ) {}

  async readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {
    const albums = await this.albumReader.listAlbums()
    const others = albums.filter(({ id, photoCount }) => id !== albumId && photoCount > 0)
    const limiter = new ConcurrencyLimiter(ALBUM_SEARCHES_AT_ONCE)
    const memberships = await Promise.all(
      others.map((other) => limiter.run(() => this.findSharedPhotoIds(albumId, other))),
    )
    return OtherAlbumsReader.collectByPhoto(memberships.flat())
  }

  private async findSharedPhotoIds(albumId: string, { id, name }: AlbumSummary) {
    const filter: AssetFilter =
      albumId === TIMELINE_ID
        ? { ...ScopeFilter.build(albumId), albumIds: { any: [id] } }
        : { albumIds: { all: [albumId, id] } }
    const photos = await this.searcher.findPhotos(filter)
    return photos.map((photo) => ({ photoId: photo.id, album: { id, name } }))
  }

  private static collectByPhoto(
    memberships: { photoId: string; album: NamedAlbum }[],
  ): OtherAlbumsByPhoto {
    const byPhoto = Map.groupBy(memberships, ({ photoId }) => photoId)
    return Object.fromEntries(
      [...byPhoto].map(([photoId, entries]) => [photoId, entries.map(({ album }) => album)]),
    )
  }
}
