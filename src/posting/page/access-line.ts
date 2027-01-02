import type { AccountState } from '../wire/models/connection-view'
import type { PageAccount } from './hooks/sending/use-publishing'
import type { ZonedTimes } from './zoned-times'

const LINES: Record<AccountState, (day: string) => string> = {
  connected: (day) => `Access expires on ${day}`,
  expiring: (day) => `Access expires on ${day}. Connect again before then.`,
  expired: (day) => `Access expired on ${day}.`,
  unreadable: () => 'Cullgull can no longer read its access to this account.',
}

/** When the access to an account ends, in words. */
export class AccessLine {
  static describe({ state, expiresAt }: PageAccount, times: ZonedTimes): string {
    return LINES[state](times.writeDay(expiresAt))
  }
}
