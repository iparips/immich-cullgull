export class PublishStarted {
  /** Settles when the attempt, and any look after it, is over. Never rejects. */
  constructor(readonly finished: Promise<void>) {}
}
