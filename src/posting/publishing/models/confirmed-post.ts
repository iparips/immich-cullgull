import { ServerAddress } from '../../pixelfed'
import type { AttemptAccount } from '../../deliveries/models/attempt-account'
import type { PostContent } from './post-content'

/** What was on the screen when the user confirmed. */
export class ConfirmedPost {
  constructor(
    readonly username: string,
    /** Such as pixelfed.example. */
    readonly host: string,
    readonly content: PostContent,
  ) {}

  isFor({ username, server }: AttemptAccount): boolean {
    return this.username === username && this.host === ServerAddress.getHost(server)
  }
}
