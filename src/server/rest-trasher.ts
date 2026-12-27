import type { AlbumReader, AssetTrasher } from '../immich'
import type { TrashOutcome } from '../wire/models/trash-outcome'
import type { TrashRequest } from '../wire/models/trash-request'
import type { KeeperRepository } from './keeper-repository'
import { TrashRefusal } from './trash-refusal'

const TRASH_BATCH_SIZE = 500

interface SentBatches {
  finishedCount: number
  failure: string | null
}

export class RestTrasher {
  constructor(
    private readonly assetTrasher: AssetTrasher,
    private readonly albumReader: AlbumReader,
    private readonly keeperRepository: KeeperRepository,
  ) {}

  /** Throws TrashRefusal, having trashed nothing, when trashing would not be safe. */
  async trash(albumId: string, { photoIds, keeperIds }: TrashRequest): Promise<TrashOutcome> {
    await this.refuseWhenTrashIsOff()
    const pickedIds = new Set(await this.keeperRepository.readPickedIds(albumId))
    if (!keeperIds.some((id) => pickedIds.has(id))) {
      throw new TrashRefusal('Nothing was trashed: none of the picks is still picked in Immich.')
    }
    const unpickedIds = photoIds.filter((id) => !pickedIds.has(id))
    const { finishedCount, failure } = await this.sendBatches(unpickedIds)
    if (failure === null) return RestTrasher.buildOutcome(photoIds, new Set(unpickedIds), null)
    const finishedIds = new Set(unpickedIds.slice(0, finishedCount))
    return this.buildOutcomeFromAlbum(albumId, photoIds, finishedIds, failure)
  }

  /** With its trash off, Immich would delete the photos for good that night. */
  private async refuseWhenTrashIsOff(): Promise<void> {
    if (await this.assetTrasher.isTrashOn()) return
    throw new TrashRefusal("Nothing was trashed: Immich's trash is turned off.")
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
      return RestTrasher.buildOutcome(photoIds, movedIds, failure)
    } catch {
      const message = `${failure}. The album could not be read again, so reload the page.`
      return RestTrasher.buildOutcome(photoIds, finishedIds, message)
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
