import type { GroupDrafter } from '../drafting'
import type { UnknownPostChecker } from '../publishing'
import type { PostingServer } from '../server'

/** What the start needs of posting. */
export interface PostingSide {
  server: PostingServer
  /** Its recover runs once the server has its port. */
  checker: UnknownPostChecker
  /** Its recover runs then too, before any request can start to write. */
  drafter: GroupDrafter
}
