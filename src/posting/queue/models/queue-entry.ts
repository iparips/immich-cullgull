import type { ApprovedPhotos } from '../approved-photos'

export class QueueEntry {
  constructor(
    readonly postId: number,
    readonly photos: ApprovedPhotos,
    /** Its last attempt when it was approved, or null. A later one was made while it was queued. */
    readonly lastAttemptId: number | null,
    /** When its text or order last changed since the approval, or null. An ISO time. */
    readonly editedAt: string | null,
  ) {}
}
