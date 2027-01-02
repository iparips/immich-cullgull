import { ErrorCause } from '../error-cause'
import { FailureMessages } from '../failure-messages'
import type { PublishStep } from './publish-step'

/** Ends an attempt when it is certain that there is no post. */
export class AttemptFailure extends Error {
  constructor(
    readonly step: PublishStep,
    /** In the words the page shows. */
    message: string,
    /** For the log, as ErrorCause gives it. */
    readonly loggedCause: string,
  ) {
    super(message)
  }

  static buildFrom(step: PublishStep, error: unknown, server: string): AttemptFailure {
    const message = FailureMessages.describe(error, server)
    return new AttemptFailure(step, message, ErrorCause.describe(error))
  }
}
