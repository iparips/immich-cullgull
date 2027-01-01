import type { PostPhoto } from './post-photo'

/** An interface, since ESLint allows a constructor four parameters. */
export interface Post {
  readonly id: number
  readonly tagName: string
  /** Null for a group made in Immich, or with no title typed. */
  readonly title: string | null
  readonly caption: string
  readonly photos: readonly PostPhoto[]
  /** In the album at the last refresh. */
  readonly videoCount: number
}
