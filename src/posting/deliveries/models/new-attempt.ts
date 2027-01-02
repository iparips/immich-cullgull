export class NewAttempt {
  constructor(
    readonly caption: string,
    readonly photoCount: number,
    /** The posting time it serves, an ISO time. Null for one by hand. */
    readonly scheduledFor: string | null,
  ) {}
}
