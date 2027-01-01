import type { PostPhoto } from './post-photo'

/** An interface, since ESLint allows a constructor four parameters. */
export interface Post {
  readonly id: number
  readonly tagName: string
  readonly caption: string
  readonly photos: readonly PostPhoto[]
  /** In the album at the last refresh. */
  readonly videoCount: number
}
