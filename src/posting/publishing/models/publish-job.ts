import type { Delivery } from '../../deliveries/models/delivery'
import type { PixelfedSession } from '../../pixelfed/models/pixelfed-session'
import type { PlannedPhoto } from './planned-photo'

export class PublishJob {
  constructor(
    readonly delivery: Delivery,
    readonly session: PixelfedSession,
    readonly photos: readonly PlannedPhoto[],
  ) {}
}
