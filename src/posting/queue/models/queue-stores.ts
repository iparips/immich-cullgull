import type { QueueRepository } from '../queue-repository'
import type { QueueStateRepository } from '../queue-state-repository'
import type { TurnRepository } from '../turn-repository'

export interface QueueStores {
  queue: QueueRepository
  turns: TurnRepository
  states: QueueStateRepository
}
