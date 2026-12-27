import type { AlbumReader, AssetTrasher } from '../immich'
import { NO_ALBUM_ID } from '../wire/models/no-album'
import type { TrashOutcome } from '../wire/models/trash-outcome'
import { TrashRefusal } from './trash-refusal'

const TRASH_BATCH_SIZE = 500

interface SentBatches {
  finishedCount: number
  failure: string | null
}

/** Trashes photos in batches, and says which of them moved. */
export class PhotoTrasher {
  constructor(
    private readonly assetTrasher: AssetTrasher,
    private readonly albumReader: AlbumReader,
  ) {}

  /** Trashes those of photoIds that may be, and reports the others kept. */
  async trash(
    albumId: string,
    photoIds: string[],
    canTrashFn: (photoId: string) => boolean,
  ): Promise<TrashOutcome> {
    await this.refuseWhenTrashIsOff()
    const allowedIds = await this.keepPhotosInNoAlbum(albumId, photoIds.filter(canTrashFn))
    const { finishedCount, failure } = await this.sendBatches(allowedIds)
    if (failure === null) return PhotoTrasher.buildOutcome(photoIds, new Set(allowedIds), null)
    const finishedIds = new Set(allowedIds.slice(0, finishedCount))
    return this.buildOutcomeFromAlbum(albumId, photoIds, finishedIds, failure)
  }

  /** Throws at the first batch Immich refuses. Restoring them all again is safe. */
  async restore(photoIds: string[]): Promise<void> {
    if (photoIds.length === 0) return
    await this.assetTrasher.restore(photoIds.slice(0, TRASH_BATCH_SIZE))
    return this.restore(photoIds.slice(TRASH_BATCH_SIZE))
  }

  /** With its trash off, Immich would delete the photos for good that night. */
  private async refuseWhenTrashIsOff(): Promise<void> {
    if (await this.assetTrasher.isTrashOn()) return
    throw new TrashRefusal("Nothing was trashed: Immich's trash is turned off.")
  }

  /** Leaves out a photo put in an album since the page loaded, which the page never warned of. */
  private async keepPhotosInNoAlbum(albumId: string, photoIds: string[]): Promise<string[]> {
    if (albumId !== NO_ALBUM_ID) return photoIds
    const photos = await this.albumReader.readPhotos(albumId)
    const noAlbumIds = new Set(photos.map(({ id }) => id))
    return photoIds.filter((id) => noAlbumIds.has(id))
  }

  private async sendBatches(photoIds: string[], finishedCount = 0): Promise<SentBatches> {
    const batch = photoIds.slice(finishedCount, finishedCount + TRASH_BATCH_SIZE)
    if (batch.length === 0) return { finishedCount, failure: null }
    try {
      await this.assetTrasher.trash(batch)
    } catch (error) {
      return { finishedCount, failure: (error as Error).message }
    }
    return this.sendBatches(photoIds, finishedCount + batch.length)
  }

  /** One bad ID fails a whole batch without being named, so the album says what moved. */
  private async buildOutcomeFromAlbum(
    albumId: string,
    photoIds: string[],
    finishedIds: Set<string>,
    failure: string,
  ): Promise<TrashOutcome> {
    try {
      const photos = await this.albumReader.readPhotos(albumId)
      const albumIds = new Set(photos.map(({ id }) => id))
      const movedIds = new Set(photoIds.filter((id) => !albumIds.has(id)))
      return PhotoTrasher.buildOutcome(photoIds, movedIds, failure)
    } catch {
      const message = `${failure}. The album could not be read again, so reload the page.`
      return PhotoTrasher.buildOutcome(photoIds, finishedIds, message)
    }
  }

  private static buildOutcome(
    photoIds: string[],
    movedIds: Set<string>,
    failure: string | null,
  ): TrashOutcome {
    return {
      movedIds: photoIds.filter((id) => movedIds.has(id)),
      keptIds: photoIds.filter((id) => !movedIds.has(id)),
      failure,
    }
  }
}
