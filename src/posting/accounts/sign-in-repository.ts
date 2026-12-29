import { randomBytes } from 'node:crypto'
import { SignIn } from './sign-in'

const LIFETIME_MS = 10 * 60 * 1000
const STATE_BYTES = 32

/** The sign-in begun last. In memory, so a restart ends it. */
export class SignInRepository {
  private signIn: SignIn | null = null
  private failure: string | null = null

  constructor(private readonly nowFn: () => number) {}

  /** Forgets the last failure, and returns the new state value. */
  begin(server: string): string {
    const state = randomBytes(STATE_BYTES).toString('base64url')
    this.failure = null
    this.signIn = new SignIn(state, server, this.nowFn())
    return state
  }

  saveApprovalUrl(url: string): void {
    this.signIn = this.signIn?.withApprovalUrl(url) ?? null
  }

  /** Where the sign-in begun last is approved. Null once it is spent or 10 minutes old. */
  getApprovalUrl(): string | null {
    return this.findCurrent()?.approvalUrl ?? null
  }

  /** The server it was begun for, once and within 10 minutes, forgetting the last failure. Null otherwise. */
  take(state: string): string | null {
    const signIn = this.findCurrent()
    if (signIn?.state !== state) return null
    this.signIn = null
    this.failure = null
    return signIn.server
  }

  recordFailure(message: string): void {
    this.failure = message
  }

  getFailure(): string | null {
    return this.failure
  }

  private findCurrent(): SignIn | null {
    if (this.signIn === null) return null
    return this.nowFn() - this.signIn.begunAt < LIFETIME_MS ? this.signIn : null
  }
}
