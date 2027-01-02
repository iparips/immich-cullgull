import type { Attempt } from './models/attempt'
import type { Delivery } from './models/delivery'

export class AttemptFinder {
  /** The attempt that uploaded any of this media. Null when none did. */
  static findByMedia(delivery: Delivery, mediaIds: readonly string[]): Attempt | null {
    // On another server, the same ID is another photo.
    const { server } = AttemptFinder.getLast(delivery).account
    const attempt = delivery.attempts.find(
      ({ account, uploads }) =>
        account.server === server && uploads.some(({ mediaId }) => mediaIds.includes(mediaId)),
    )
    return attempt ?? null
  }

  /** The one whose last attempt serves it: one that has not failed, or else the one sent last. */
  static findByPostingTime(deliveries: readonly Delivery[], scheduledFor: string): Delivery | null {
    const newestFirst = deliveries
      .filter((delivery) => AttemptFinder.getLast(delivery).scheduledFor === scheduledFor)
      .sort((a, b) => AttemptFinder.getLast(b).id - AttemptFinder.getLast(a).id)
    return newestFirst.find(({ state }) => state !== 'failed') ?? newestFirst[0] ?? null
  }

  static getLast({ attempts }: Delivery): Attempt {
    return attempts[attempts.length - 1]
  }
}
