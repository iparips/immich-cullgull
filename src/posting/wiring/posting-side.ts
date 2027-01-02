import type { UnknownPostChecker } from '../publishing'
import type { PostingServer } from '../server'

/** What the start needs of posting. */
export interface PostingSide {
  server: PostingServer
  /** Its recover runs once the server has its port. */
  checker: UnknownPostChecker
}
