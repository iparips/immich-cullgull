import type { AttemptAccount } from '../../deliveries/models/attempt-account'
import type { Doubt } from '../../deliveries/models/doubt'
import { PixelfedError, ServerAddress } from '../../pixelfed'

const UNAUTHORISED = 401
const MS_PER_MINUTE = 60_000

/** Why a look could not settle a post, in the words the page shows before "Check again". */
export class LookDoubts {
  static readonly uploadTaken = LookDoubts.build(
    'Pixelfed has used the photos, but shows no post yet. Check again later.',
  )
  static readonly tooManyPosts = LookDoubts.build(
    'Could not check. More than 1,000 newer posts would have to be read.',
  )

  static buildOtherAccount(account: AttemptAccount): Doubt {
    const name = LookDoubts.describeAccount(account)
    return LookDoubts.build(`This went to ${name}. Connect that account, then check again.`)
  }

  static buildNoAccess(account: AttemptAccount): Doubt {
    const name = LookDoubts.describeAccount(account)
    return LookDoubts.build(`Connect ${name} again, then check again.`)
  }

  /** Rounded up to a whole minute, so that the page's clock shows a time late enough. */
  static buildTooSoon(checkAfterMs: number): Doubt {
    const checkAfter = new Date(Math.ceil(checkAfterMs / MS_PER_MINUTE) * MS_PER_MINUTE)
    return { reason: 'Pixelfed may still be making it.', checkAfter: checkAfter.toISOString() }
  }

  static buildFromError(error: unknown, account: AttemptAccount): Doubt {
    if (!(error instanceof PixelfedError)) {
      return LookDoubts.build('Could not check. The server log names the error.')
    }
    if (error.status === UNAUTHORISED) return LookDoubts.buildNoAccess(account)
    return LookDoubts.build(`Could not check. ${error.message}`)
  }

  private static build(reason: string): Doubt {
    return { reason, checkAfter: null }
  }

  private static describeAccount({ username, server }: AttemptAccount): string {
    return `@${username} on ${ServerAddress.getHost(server)}`
  }
}
