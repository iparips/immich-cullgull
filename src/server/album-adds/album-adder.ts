import type { AlbumWriter, PhotoAddition } from '../../immich'
import type { AlbumAddOutcome, PhotoRefusal } from '../../wire/models/album-adds/album-add-outcome'
import type { LastAlbumRepository } from './last-album-repository'

export class AlbumAdder {
  constructor(
    private readonly albumWriter: AlbumWriter,
    private readonly lastAlbumRepository: LastAlbumRepository,
  ) {}

  async addToAlbum(albumId: string, photoIds: string[]): Promise<AlbumAddOutcome> {
    const additions = await this.albumWriter.addPhotos(albumId, photoIds)
    const added = additions.filter(({ success }) => success)
    const alreadyIn = additions.filter(AlbumAdder.isAlreadyIn)
    return {
      albumId,
      inAlbumIds: [...added, ...alreadyIn].map(({ id }) => id),
      addedCount: added.length,
      alreadyInCount: alreadyIn.length,
      refusals: AlbumAdder.countRefusals(additions),
      rememberFailure: await this.rememberAlbum(albumId, added.length),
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
    return this.lastAlbumRepository.write(albumId).then(
      () => null,
      (error: Error) => error.message,
    )
  }

  private static countRefusals(additions: PhotoAddition[]): PhotoRefusal[] {
    const refused = additions.filter(
      (addition) => !addition.success && !AlbumAdder.isAlreadyIn(addition),
    )
    const byReason = Map.groupBy(refused, ({ error }) => error ?? null)
    return [...byReason].map(([reason, { length }]) => ({ reason, count: length }))
  }

  private static isAlreadyIn({ error }: PhotoAddition): boolean {
    return error === 'duplicate'
  }
}
