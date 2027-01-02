import type { TurnOutcome } from '../../queue/models/turn'

/** What a turn does next. */
export type TurnStep =
  | { readonly kind: 'wait' }
  | { readonly kind: 'try' }
  | { readonly kind: 'look'; readonly postId: number }
  | EndStep

export interface EndStep {
  readonly kind: 'end'
  readonly outcome: TurnOutcome
  readonly postId: number | null
}
