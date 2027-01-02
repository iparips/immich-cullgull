import type { AccountRepository } from '../accounts'
import type { PixelfedAccount } from '../accounts/models/pixelfed-account'
import { PostingRefusal } from '../models/posting-refusal'
import { type PausedBy, QueueState } from './models/queue-state'
import type { QueueStores } from './models/queue-stores'

/**
 * Starts and stops the Queue. Whatever stops it, or starts it again, closes the posting time that
 * is being handled.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueSwitch {
  constructor(
    private readonly stores: QueueStores,
    private readonly accounts: AccountRepository,
    private readonly nowFn: () => number,
  ) {}

  /** Does nothing while it is paused already, whoever paused it. */
  pause(by: PausedBy): void {
    const { pausedBy } = this.stores.states.find()
    if (pausedBy === null) this.stop(by)
  }

  /** For the account connected now. Throws PostingRefusal without one. */
  resume(): void {
    const account = this.accounts.find()
    if (account === null) throw new PostingRefusal('Connect your Pixelfed account first.')
    this.run(account)
  }

  /** After new posting times: closes an open turn, and counts from now. */
  restart(): void {
    const { pausedBy, account } = this.stores.states.find()
    this.closeTurn()
    this.stores.states.save(new QueueState(pausedBy, this.readTime(), account))
  }

  /** After a sign-in. One paused by another account waits for resume, whoever signs in. */
  handleSignIn(): void {
    const account = this.accounts.find()
    const { pausedBy, countFrom } = this.stores.states.find()
    if (account === null || pausedBy === 'account') return
    const isForOther = !this.isFor(account)
    if (isForOther && !this.isEmpty()) this.stop('account')
    else if (pausedBy === 'access') this.run(account)
    else if (isForOther) this.stores.states.save(new QueueState(pausedBy, countFrom, account))
  }

  /** Before a try. True when it had to pause, since another account is connected. */
  pauseForOtherAccount(): boolean {
    const account = this.accounts.find()
    if (account === null || this.isFor(account)) return false
    this.stop('account')
    return true
  }

  /** Before a group joins. An empty Queue takes the account connected now, and counts from now. */
  prepareForGroup(): void {
    if (!this.isEmpty()) return
    const { pausedBy } = this.stores.states.find()
    this.stores.states.save(new QueueState(pausedBy, this.readTime(), this.accounts.find()))
  }

  private stop(by: PausedBy): void {
    const { countFrom, account } = this.stores.states.find()
    this.closeTurn()
    this.stores.states.save(new QueueState(by, countFrom, account))
  }

  private run(account: PixelfedAccount): void {
    this.closeTurn()
    this.stores.states.save(new QueueState(null, this.readTime(), account))
  }

  private closeTurn(): void {
    const turn = this.stores.turns.find()
    if (turn !== null) this.stores.turns.end(turn.dueAt, 'closed', null)
  }

  /** Whether the groups were approved for it. True while the Queue has no account yet. */
  private isFor({ server, id }: PixelfedAccount): boolean {
    const { account } = this.stores.states.find()
    return account === null || (account.server === server && account.id === id)
  }

  private isEmpty(): boolean {
    return this.stores.queue.list().length === 0
  }

  private readTime(): string {
    return new Date(this.nowFn()).toISOString()
  }
}
