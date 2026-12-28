export class ImmichError extends Error {
  /** A null status means Immich did not answer. */
  constructor(
    message: string,
    readonly status: number | null,
    /** Immich's own words, or null when it gave none. */
    readonly reason: string | null = null,
  ) {
    super(message)
    this.name = 'ImmichError'
  }

  /** Keeps the status, and passes on an error that has no message here. */
  static throwExplained(error: unknown, messages: Record<number, string>): never {
    const status = error instanceof ImmichError ? error.status : null
    const message = status === null ? undefined : messages[status]
    throw message === undefined ? error : new ImmichError(message, status)
  }
}
