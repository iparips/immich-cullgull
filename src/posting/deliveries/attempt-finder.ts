import type { Attempt } from './models/attempt'
import type { Delivery } from './models/delivery'

export class AttemptFinder {
  /** The attempt that uploaded any of this media. Null when none did. */
  static findByMedia({ attempts }: Delivery, mediaIds: readonly string[]): Attempt | null {
    const attempt = attempts.find(({ uploads }) =>
      uploads.some(({ mediaId }) => mediaIds.includes(mediaId)),
    )
    return attempt ?? null
  }

  static getLast({ attempts }: Delivery): Attempt {
    return attempts[attempts.length - 1]
  }
}
