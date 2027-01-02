import type { Fault } from '../../deliveries/models/fault'

export interface DeliveryView {
  state: 'publishing' | 'failed' | 'unknown'
  /** Why it failed, or why the last look was not sure. */
  reason: string | null
  /** Whose fault the failure was. Null unless failed, and for an old failure. */
  fault: Fault | null
  /** An ISO time. */
  checkAfter: string | null
  /** Null unless publishing. */
  progress: { sentPhotos: number; totalPhotos: number; isCreating: boolean } | null
}
