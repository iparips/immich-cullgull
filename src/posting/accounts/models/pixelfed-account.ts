import type { ServerLimits } from '../../pixelfed/models/server-limits'

/** An interface, since ESLint allows a constructor four parameters. */
export interface PixelfedAccount {
  /** An origin, such as https://pixelfed.example. */
  readonly server: string
  readonly id: string
  readonly username: string
  /** An ISO time. */
  readonly expiresAt: string
  readonly limits: ServerLimits
}
