import type { DeliveryRepository } from '../../deliveries'
import type { QueueRepository, QueueSwitch, TurnRepository } from '../../queue'

export interface ScheduleParts {
  queue: QueueRepository
  turns: TurnRepository
  queueSwitch: QueueSwitch
  deliveries: DeliveryRepository
}
