import type { PostingServer } from '../server'

/** What the start needs of posting. */
export interface PostingSide {
  server: PostingServer
  /**
   * Marks the writing cut off by the last stop as failed, before anything is awaited. Then it looks
   * for the posts cut off by it, and starts the schedule. Runs once the server has its port.
   */
  startFn: () => Promise<void>
}
