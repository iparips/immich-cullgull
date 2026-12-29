export type AccountState = 'connected' | 'expiring' | 'expired' | 'unreadable'

export interface ConnectionView {
  /** server is a host, such as pixelfed.example. expiresAt is an ISO time. */
  account: { username: string; server: string; expiresAt: string; state: AccountState } | null
  /** Why the last sign-in failed. */
  signInFailure: string | null
}
