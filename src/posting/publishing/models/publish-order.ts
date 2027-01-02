import type { ConfirmedPost } from './confirmed-post'

export class PublishOrder {
  constructor(
    readonly postId: number,
    /** Null when nobody is at the page. */
    readonly confirmed: ConfirmedPost | null,
    /** The posting time it serves, an ISO time. Null for one by hand. */
    readonly scheduledFor: string | null,
  ) {}
}
