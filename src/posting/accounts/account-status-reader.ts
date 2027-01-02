import { ServerAddress } from '../pixelfed'
import type { AccountState, ConnectionView } from '../wire/models/connection-view'
import type { AccountRepository } from './account-repository'
import type { PixelfedAccount } from './models/pixelfed-account'
import type { SignInRepository } from './sign-in-repository'

const WARNING_MS = 14 * 24 * 60 * 60 * 1000

/**
 * Tells whether the connected account can be used, and how the last sign-in failed.
 *
 * Externals:
 * - Posting database: reads
 * - Key file: reads
 */
export class AccountStatusReader {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly signIns: SignInRepository,
    private readonly nowFn: () => number,
  ) {}

  async read(): Promise<ConnectionView> {
    const account = this.accounts.find()
    const signInFailure = this.signIns.getFailure()
    if (account === null) return { account: null, signInFailure }
    const { username, expiresAt } = account
    const server = ServerAddress.getHost(account.server)
    const state = await this.readState(account)
    return { account: { username, server, expiresAt, state }, signInFailure }
  }

  /** Unreadable comes first, since access that cannot be used has no expiry worth showing. */
  private async readState({ expiresAt }: PixelfedAccount): Promise<AccountState> {
    if ((await this.accounts.openSession()) === null) return 'unreadable'
    const remainingMs = Date.parse(expiresAt) - this.nowFn()
    if (remainingMs <= 0) return 'expired'
    return remainingMs <= WARNING_MS ? 'expiring' : 'connected'
  }
}
