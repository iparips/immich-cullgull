import { Poller } from '../../concurrency'
import type { AssetReader } from '../../immich'
import type { AssetDetails } from '../../immich/models/asset-details'
import type { Photo } from '../../wire/models/photo'

const LIMIT_MS = 30_000

interface RedrawOutcome {
  photo: Photo
  isRedrawn: boolean
}

/**
 * Immich answers an edit at once, and redraws the photo in the background. The redraw ends with
 * writing the photo's size, which moves updatedAt on too.
 */
export class RedrawWaiter {
  constructor(private readonly assetReader: AssetReader) {}

  /** Sends the change, then waits. isRedrawn is false when the time ran out. */
  async run(before: AssetDetails, sendFn: () => Promise<void>): Promise<RedrawOutcome> {
    const readFn = () => this.assetReader.read(before.photo.id)
    await sendFn()
    // Read after the edit, since storing one moves updatedAt on as well.
    const baseline = await readFn()
    const isRedrawnFn = (details: AssetDetails) =>
      RedrawWaiter.hasNewSize(before, details) || RedrawWaiter.isLater(details, baseline)
    const last = isRedrawnFn(baseline)
      ? baseline
      : await new Poller(LIMIT_MS).poll(readFn, isRedrawnFn)
    return { photo: last.photo, isRedrawn: isRedrawnFn(last) }
  }

  private static hasNewSize(before: AssetDetails, now: AssetDetails): boolean {
    return before.photo.width !== now.photo.width || before.photo.height !== now.photo.height
  }

  private static isLater(details: AssetDetails, baseline: AssetDetails): boolean {
    return Date.parse(details.updatedAt) > Date.parse(baseline.updatedAt)
  }
}
