import { ServerAddress } from './server-address'

export class PixelfedError extends Error {
  constructor(
    message: string,
    /** Null when the server did not answer. */
    readonly status: number | null,
    /** The answer's error field when it is one word, such as invalid_client. */
    readonly code: string | null = null,
    /** The server's own words. Null when it gave none. */
    readonly serverMessage: string | null = null,
  ) {
    super(message)
    this.name = 'PixelfedError'
  }

  static unreachable(server: string): PixelfedError {
    return new PixelfedError(`Could not reach ${ServerAddress.getHost(server)}.`, null)
  }

  /** 200 unless told otherwise, for a welcome answer with something missing. */
  static notPixelfed(server: string, status = 200): PixelfedError {
    const host = ServerAddress.getHost(server)
    return new PixelfedError(`${host} did not answer as a Pixelfed server does.`, status)
  }

  static redirected(server: string, otherHost: string, status: number): PixelfedError {
    const host = ServerAddress.getHost(server)
    return new PixelfedError(
      `${host} sends its visitors to ${otherHost}. Try that address.`,
      status,
    )
  }
}
