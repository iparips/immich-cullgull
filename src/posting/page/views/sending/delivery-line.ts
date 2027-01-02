import type { DeliveryView } from '../../../wire/models/delivery-view'
import type { ZonedTimes } from '../../zoned-times'

const UNKNOWN = 'Cullgull does not know whether Pixelfed made this post.'

/** How far a group has come on Pixelfed, in words. */
export class DeliveryLine {
  /** For the end of a group's page. An unknown one says more on a second line. */
  static describe(delivery: DeliveryView, times: ZonedTimes): string {
    const { state, reason, checkAfter } = delivery
    if (state === 'publishing') return DeliveryLine.describeProgress(delivery)
    if (state === 'failed') return DeliveryLine.describeFailure(reason)
    const wait = checkAfter && `Check again after ${times.writeMoment(checkAfter)}.`
    return DeliveryLine.join([UNKNOWN, DeliveryLine.join([reason, wait], ' ')], '\n')
  }

  static describeFailure(reason: string | null): string {
    return DeliveryLine.join(['Not published.', reason], ' ')
  }

  /** For its row in Groups. */
  static describeShortly(delivery: DeliveryView): string {
    if (delivery.state === 'publishing') return DeliveryLine.describeProgress(delivery)
    return delivery.state === 'failed' ? 'Failed' : 'Unknown'
  }

  private static describeProgress({ progress }: DeliveryView): string {
    if (progress === null || progress.isCreating) return 'Making the post'
    const { sentPhotos, totalPhotos } = progress
    const isLastSent = sentPhotos >= totalPhotos
    return isLastSent ? 'Making the post' : `Sending photo ${sentPhotos + 1} of ${totalPhotos}`
  }

  private static join(parts: (string | null)[], separator: string): string {
    return parts.filter((part) => part !== null && part !== '').join(separator)
  }
}
