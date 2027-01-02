import type { TextRepository } from '../suggestions'
import type { ConfirmedPost } from './models/confirmed-post'
import type { PublishGuard } from './publish-guard'

/**
 * Saves the texts that the user confirmed on the page.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class ConfirmedTextSaver {
  constructor(
    private readonly guard: PublishGuard,
    private readonly texts: TextRepository,
  ) {}

  /** Throws PostingRefusal when the account or the photos are no longer those. */
  save(postId: number, confirmed: ConfirmedPost): void {
    this.guard.refuseOtherPhotos(postId, confirmed)
    const { caption, photos } = confirmed.content
    this.texts.saveConfirmed(postId, null, caption)
    photos.forEach(({ assetId, altText }) => this.texts.saveConfirmed(postId, assetId, altText))
  }
}
