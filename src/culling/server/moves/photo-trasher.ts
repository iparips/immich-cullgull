import type { AssetTrasher } from '../../immich'
import type { AlbumReader } from '../../../shared/immich'
import { BatchMover } from './batch-mover'
import { MoveRefusal } from './move-refusal'
import { MovedPhotos } from './moved-photos'

/**
 * Moves photos to Immich's trash and back, and refuses to while the trash is off.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class PhotoTrasher {
  constructor(
    private readonly assetTrasher: AssetTrasher,
    private readonly albumReader: AlbumReader,
  ) {}

  async trash(albumId: string, photoIds: string[]): Promise<MovedPhotos> {
    if (photoIds.length === 0) return new MovedPhotos([], null)
    await this.refuseWhenTrashIsOff()
    return BatchMover.move(
      photoIds,
      (batch) => this.assetTrasher.trash(batch),
      () => this.readIdsGoneFrom(albumId, photoIds),
    )
  }

  /** Throws at the first batch Immich refuses. Restoring them all again is safe. */
  restore(photoIds: readonly string[]): Promise<void> {
    return BatchMover.sendAll(photoIds, (batch) => this.assetTrasher.restore(batch))
  }

  /** With its trash off, Immich would delete the photos for good that night. */
  private async refuseWhenTrashIsOff(): Promise<void> {
    if (await this.assetTrasher.isTrashOn()) return
    throw new MoveRefusal("Immich's trash is turned off, so nothing was deleted.")
  }

  private async readIdsGoneFrom(albumId: string, photoIds: string[]): Promise<string[]> {
    const photos = await this.albumReader.readPhotos(albumId)
    const albumIds = new Set(photos.map(({ id }) => id))
    return photoIds.filter((id) => !albumIds.has(id))
  }
}
