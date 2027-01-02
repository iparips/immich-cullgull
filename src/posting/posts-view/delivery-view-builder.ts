import { AttemptFinder } from '../deliveries'
import type { Delivery } from '../deliveries/models/delivery'
import type { DeliveryView } from '../wire/models/delivery-view'

export class DeliveryViewBuilder {
  /** Null for a post never sent, and for a published one, which is no group any more. */
  static build(delivery: Delivery | null): DeliveryView | null {
    if (delivery === null) return null
    const { state, failure, fault, doubt } = delivery
    if (state === 'published') return null
    return {
      state,
      reason: failure ?? doubt?.reason ?? null,
      fault,
      checkAfter: doubt?.checkAfter ?? null,
      progress: state === 'publishing' ? DeliveryViewBuilder.buildProgress(delivery) : null,
    }
  }

  private static buildProgress(delivery: Delivery): DeliveryView['progress'] {
    const { uploads, photoCount, createSentAt } = AttemptFinder.getLast(delivery)
    return {
      sentPhotos: uploads.length,
      totalPhotos: photoCount,
      isCreating: createSentAt !== null,
    }
  }
}
