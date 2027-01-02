import { MovedPhotos } from './moved-photos'

const BATCH_SIZE = 500

type SendFn = (batch: string[]) => Promise<void>

/**
 * Sends photos to Immich in batches, one after another.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class BatchMover {
  /**
   * Stops at the first batch refused. One bad ID fails a whole batch without being named, so
   * readMovedIdsFn then says what moved.
   */
  static async move(
    photoIds: string[],
    sendFn: SendFn,
    readMovedIdsFn: () => Promise<string[]>,
  ): Promise<MovedPhotos> {
    const finishedIds: string[] = []
    try {
      await BatchMover.sendAll(photoIds, async (batch) => {
        await sendFn(batch)
        finishedIds.push(...batch)
      })
      return new MovedPhotos(photoIds, null)
    } catch (error) {
      const { message } = error as Error
      return readMovedIdsFn().then(
        (movedIds) => new MovedPhotos(movedIds, message),
        () => BatchMover.buildUnread(finishedIds, message),
      )
    }
  }

  /** Throws at the first batch refused. Sends nothing for no photos. */
  static async sendAll(photoIds: readonly string[], sendFn: SendFn): Promise<void> {
    if (photoIds.length === 0) return
    await sendFn(photoIds.slice(0, BATCH_SIZE))
    return BatchMover.sendAll(photoIds.slice(BATCH_SIZE), sendFn)
  }

  private static buildUnread(finishedIds: string[], failure: string): MovedPhotos {
    const message = `${failure}. The album could not be read again, so reload the page.`
    return new MovedPhotos(finishedIds, message)
  }
}
