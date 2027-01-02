import { ImmichError } from '../../../shared/immich'
import type { Fault } from '../../deliveries/models/fault'
import { PixelfedError, PixelfedRefusal } from '../../pixelfed'
import type { PublishStep } from '../models/publish-step'

const UNAUTHORISED = 401
const FORBIDDEN = 403
/** Request Timeout, and Too Many Requests. */
const BUSY_STATUSES = [408, 429]

/** Tells whose fault it is that an attempt failed. */
export class AttemptFaults {
  /** In the prepare step an error without a code means a picture that cannot be made: the group's. */
  static find(step: PublishStep, error: unknown): Fault {
    if (error instanceof ImmichError) return AttemptFaults.findForImmich(error)
    if (error instanceof PixelfedError) return AttemptFaults.findForPixelfed(step, error)
    return step === 'prepare' && !AttemptFaults.hasCode(error) ? 'group' : 'server'
  }

  /** A rejected key is for the user to put right, and no group's fault. */
  private static findForImmich({ status }: ImmichError): Fault {
    const isKeyRejected = status === UNAUTHORISED || status === FORBIDDEN
    return isKeyRejected || !AttemptFaults.isClearRefusal(status) ? 'server' : 'group'
  }

  private static findForPixelfed(step: PublishStep, error: PixelfedError): Fault {
    const { status } = error
    const isAccessLost = step === 'verify' && status === FORBIDDEN
    if (status === UNAUTHORISED || isAccessLost) return 'access'
    const isOfGroup = step !== 'verify' && error instanceof PixelfedRefusal
    return isOfGroup && AttemptFaults.isClearRefusal(status) ? 'group' : 'server'
  }

  private static isClearRefusal(status: number | null): boolean {
    return status !== null && status >= 400 && status < 500 && !BUSY_STATUSES.includes(status)
  }

  /** As the errors of files and the database have. */
  private static hasCode(error: unknown): boolean {
    return error instanceof Error && 'code' in error
  }
}
