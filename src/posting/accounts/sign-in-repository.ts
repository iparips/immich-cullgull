import { randomBytes } from 'node:crypto'

const LIFETIME_MS = 10 * 60 * 1000
const STATE_BYTES = 32

interface SignIn {
  state: string
  server: string
  begunAt: number
  approvalUrl: string | null
}

/** The sign-in begun last. In memory, so a restart ends it. */
export class SignInRepository {
  private signIn: SignIn | null = null
  private failure: string | null = null

  constructor(private readonly nowFn: () => number) {}

  /** Forgets the last failure, and returns the new state value. */
  begin(server: string): string {
    const state = randomBytes(STATE_BYTES).toString('base64url')
    this.failure = null
    this.signIn = { state, server, begunAt: this.nowFn(), approvalUrl: null }
    return state
  }

  saveApprovalUrl(url: string): void {
    if (this.signIn) this.signIn = { ...this.signIn, approvalUrl: url }
  }

  /** Where the sign-in begun last is approved. Null once it is spent or 10 minutes old. */
  getApprovalUrl(): string | null {
    return this.findCurrent()?.approvalUrl ?? null
  }

  /** The server it was begun for, once and within 10 minutes. Null otherwise. */
  take(state: string): string | null {
    const signIn = this.findCurrent()
    if (signIn?.state !== state) return null
    this.signIn = null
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
