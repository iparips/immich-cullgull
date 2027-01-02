import { type LimitsReader, PixelfedError } from '../pixelfed'
import type { AccountRepository } from './account-repository'

/**
 * Reads the limits of the account's server again, and saves them.
 *
 * Externals:
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 */
export class LimitsRefresher {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly limitsReader: LimitsReader,
  ) {}

  /** The error when the server did not give them, which leaves the saved ones. Null otherwise, and with no account. */
  async refresh(): Promise<PixelfedError | null> {
    const account = this.accounts.find()
    if (account === null) return null
    const limits = await this.limitsReader
      .readLimits(account.server)
      .catch(LimitsRefresher.returnPixelfedError)
    if (limits instanceof PixelfedError) return limits
    // Another account may have been connected while the server was answering.
    if (this.accounts.find()?.server === account.server) this.accounts.saveLimits(limits)
    return null
  }

  private static returnPixelfedError(this: void, error: unknown): PixelfedError {
    if (error instanceof PixelfedError) return error
    throw error
  }
}
