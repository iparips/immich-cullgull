export type PausedBy = 'user' | 'access' | 'account'

export class QueueState {
  constructor(
    /** Null while it runs. */
    readonly pausedBy: PausedBy | null,
    /** An ISO time. Only later posting times are due. Null until a group was approved. */
    readonly countFrom: string | null,
    /** The one the groups were approved for. */
    readonly account: { readonly server: string; readonly id: string } | null,
  ) {}
}
