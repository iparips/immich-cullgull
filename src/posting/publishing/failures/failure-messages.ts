import { ImmichError } from '../../../shared/immich'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedError, ServerAddress } from '../../pixelfed'

/** Why an attempt failed, in the words the page shows. */
export class FailureMessages {
  /** Such as pixelfed.example said: Daily limit reached. Without the server's words, the error's own message. */
  static describe(error: unknown, server: string): string {
    if (error instanceof PixelfedError && error.serverMessage !== null) {
      return `${ServerAddress.getHost(server)} said: ${error.serverMessage}`
    }
    return FailureMessages.hasWordsForUser(error)
      ? error.message
      : 'Something went wrong. The server log names the error.'
  }

  /** Such as Photo 2 was not sent. pixelfed.example answered 500. */
  static describePhoto(position: number, error: unknown, server: string): string {
    return `Photo ${position} was not sent. ${FailureMessages.describe(error, server)}`
  }

  static describeOtherAccount(server: string): string {
    const host = ServerAddress.getHost(server)
    return `${host} says this access is for another account. Connect yours again.`
  }

  private static hasWordsForUser(error: unknown): error is Error {
    return [PixelfedError, ImmichError, PostingRefusal].some((kind) => error instanceof kind)
  }
}
