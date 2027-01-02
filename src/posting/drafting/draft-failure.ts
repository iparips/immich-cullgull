import { ImmichError } from '../../shared/immich'
import { MistralError } from '../../shared/mistral'
import { UnusableAnswer } from './models/unusable-answer'

const NO_ANSWER = 'Mistral did not answer. Try again, or type it.'
const REJECTED_KEY = 'Mistral rejected the API key. Check MISTRAL_API_KEY in .env.'
const UNUSABLE = 'Mistral gave no text that can be used. Try again, or type it.'
const UNEXPECTED = 'Something went wrong. The server log names the error.'
const UNAUTHORISED = 401
const TOO_MANY_REQUESTS = 429
const SERVER_ERROR = 500

/** Why a text was not written. */
export class DraftFailure {
  static readonly interrupted = 'Cullgull stopped while Mistral was writing. Try again, or type it.'

  /** In the words the page shows. */
  static describe(error: unknown): string {
    if (error instanceof MistralError) return DraftFailure.describeRefusal(error)
    if (error instanceof UnusableAnswer) return UNUSABLE
    if (error instanceof ImmichError) return error.message
    return DraftFailure.getName(error) === 'TimeoutError' ? NO_ANSWER : UNEXPECTED
  }

  /** What the log may hold: the error's name and status, and never its message. */
  static describeForLog(error: unknown): string {
    const { status } = (error ?? {}) as { status?: unknown }
    return `${DraftFailure.getName(error)}, status ${typeof status === 'number' ? status : 'none'}`
  }

  private static describeRefusal({ status, message }: MistralError): string {
    if (status === UNAUTHORISED) return REJECTED_KEY
    const isPassing = status === null || status === TOO_MANY_REQUESTS || status >= SERVER_ERROR
    return isPassing ? NO_ANSWER : message
  }

  private static getName(error: unknown): string {
    return error instanceof Error ? error.name : typeof error
  }
}
