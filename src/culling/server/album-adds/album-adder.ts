import type { AlbumWriter } from '../../immich'
import type { AlbumAddOutcome } from '../../wire/models/album-adds/album-add-outcome'
import type { RecentAlbumRepository } from './recent-album-repository'
import { PhotoAnswers } from './photo-answers'

/**
 * Adds photos to an album, new or not, and remembers it as the last one added to.
 *
 * Externals:
 * - Immich API: writes
 * - State folder: reads, writes
 */
export class AlbumAdder {
  constructor(
    private readonly albumWriter: AlbumWriter,
    private readonly recentAlbumRepository: RecentAlbumRepository,
  ) {}

  async addToAlbum(albumId: string, photoIds: string[]): Promise<AlbumAddOutcome> {
    const additions = await this.albumWriter.addPhotos(albumId, photoIds)
    const answers = new PhotoAnswers(additions, 'duplicate')
    const addedIds = answers.getChangedIds()
    const alreadyInIds = answers.getUnchangedIds()
    return {
      albumId,
      inAlbumIds: [...addedIds, ...alreadyInIds],
      addedCount: addedIds.length,
      alreadyInCount: alreadyInIds.length,
      refusals: answers.countRefusals(),
      rememberFailure: await this.rememberAlbum(albumId, addedIds.length),
    }
  }

  async addToNewAlbum(name: string, photoIds: string[]): Promise<AlbumAddOutcome> {
    const { id, photoCount } = await this.albumWriter.createAlbum(name, photoIds)
    const refusedCount = photoIds.length - photoCount
    return {
      albumId: id,
      inAlbumIds: photoIds,
      addedCount: photoCount,
      alreadyInCount: 0,
      refusals: refusedCount > 0 ? [{ reason: null, count: refusedCount }] : [],
      rememberFailure: await this.rememberAlbum(id, photoCount),
    }
  }

  /** Returns why it could not, since the photos are in the album either way. */
  private async rememberAlbum(albumId: string, addedCount: number): Promise<string | null> {
    if (addedCount === 0) return null
    return this.recentAlbumRepository.add(albumId).then(
      () => null,
      (error: Error) => error.message,
    )
  }
}
