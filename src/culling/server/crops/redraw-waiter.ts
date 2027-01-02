import { Poller } from '../../../shared/concurrency'
import type { AssetReader } from '../../immich'
import type { AssetDetails } from '../../immich/models/asset-details'
import type { Photo } from '../../../shared/wire/models/photo'
import { CropRefusal } from './crop-refusal'

const LIMIT_MS = 30_000

interface RedrawOutcome {
  photo: Photo
  isRedrawn: boolean
}

/**
 * Sends a change to a photo, then waits until Immich has redrawn it. Immich answers an edit at
 * once, and redraws the photo in the background. The redraw ends with writing the photo's size,
 * which moves updatedAt on too.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class RedrawWaiter {
  constructor(private readonly assetReader: AssetReader) {}

  /** Sends the change, then waits. isRedrawn is false when the time ran out. */
  async run(before: AssetDetails, sendFn: () => Promise<void>): Promise<RedrawOutcome> {
    const { id } = before.photo
    await sendFn()
    // Read after the edit, since storing one moves updatedAt on as well.
    const baseline = await this.readBaseline(id)
    const readFn = () => this.assetReader.read(id).catch(() => baseline)
    const isRedrawnFn = (details: AssetDetails) =>
      RedrawWaiter.hasNewSize(before, details) || RedrawWaiter.isLater(details, baseline)
    const last = isRedrawnFn(baseline)
      ? baseline
      : await new Poller(LIMIT_MS).poll(readFn, isRedrawnFn)
    return { photo: last.photo, isRedrawn: isRedrawnFn(last) }
  }

  /** The change is stored by now, so a read that fails must not pass for a refusal of it. */
  private async readBaseline(photoId: string): Promise<AssetDetails> {
    const baseline = await new Poller(LIMIT_MS).poll(
      () => this.assetReader.read(photoId).catch(() => null),
      (details) => details !== null,
    )
    if (baseline) return baseline
    throw new CropRefusal(
      'Immich took the change, but then stopped answering. Reload the page in a moment.',
    )
  }

  private static hasNewSize(before: AssetDetails, now: AssetDetails): boolean {
    return before.photo.width !== now.photo.width || before.photo.height !== now.photo.height
  }

  private static isLater(details: AssetDetails, baseline: AssetDetails): boolean {
    return Date.parse(details.updatedAt) > Date.parse(baseline.updatedAt)
  }
}
