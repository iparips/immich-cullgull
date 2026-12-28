export class MistralError extends Error {
  /** A null status means Mistral did not answer. */
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message)
    this.name = 'MistralError'
  }
}
