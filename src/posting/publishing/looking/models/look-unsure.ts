import type { Doubt } from '../../../deliveries/models/doubt'

export class LookUnsure {
  readonly kind = 'unsure' as const

  constructor(
    readonly doubt: Doubt,
    /** For the log. Null when no request went wrong. */
    readonly cause: string | null = null,
  ) {}
}
