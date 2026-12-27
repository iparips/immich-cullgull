export class ImmichError extends Error {
  /** A null status means Immich did not answer. */
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message)
    this.name = 'ImmichError'
  }
}
