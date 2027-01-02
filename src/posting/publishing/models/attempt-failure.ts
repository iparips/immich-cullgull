import type { Fault } from '../../deliveries/models/fault'
import { AttemptFaults, ErrorCause, FailureMessages } from '../failures'
import type { PublishStep } from './publish-step'

/** Ends an attempt when it is certain that there is no post. */
export class AttemptFailure extends Error {
  constructor(
    readonly step: PublishStep,
    /** In the words the page shows. */
    message: string,
    /** For the log, as ErrorCause gives it. */
    readonly loggedCause: string,
    readonly fault: Fault,
  ) {
    super(message)
  }

  static buildFrom(step: PublishStep, error: unknown, server: string): AttemptFailure {
    const message = FailureMessages.describe(error, server)
    const fault = AttemptFaults.find(step, error)
    return new AttemptFailure(step, message, ErrorCause.describe(error), fault)
  }
}
