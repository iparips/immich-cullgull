import type { AccountState } from '../../../wire/models/connection-view'
import type { PageAccount } from './use-publishing'

const STATES_WITH_ACCESS: readonly (AccountState | undefined)[] = ['connected', 'expiring']

export class PageAccess {
  /** False until the account is read. */
  static isGranted(account: PageAccount | null): boolean {
    return STATES_WITH_ACCESS.includes(account?.state)
  }
}
