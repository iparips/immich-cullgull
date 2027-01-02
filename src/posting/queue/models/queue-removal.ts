export class QueueRemoval {
  constructor(
    readonly postId: number,
    readonly reason: string,
    /** An ISO time. */
    readonly removedAt: string,
  ) {}
}
