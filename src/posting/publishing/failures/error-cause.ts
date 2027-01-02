import { ImmichError } from '../../../shared/immich'
import { PixelfedError } from '../../pixelfed'

export class ErrorCause {
  /** What the log may hold of an error: a status, "no answer", or the error's name. */
  static describe(error: unknown): string {
    if (error instanceof PixelfedError || error instanceof ImmichError) {
      return error.status === null ? 'no answer' : `status ${error.status}`
    }
    return error instanceof Error ? error.name : typeof error
  }
}
