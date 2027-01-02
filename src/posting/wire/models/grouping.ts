import type { PostsView } from './posts-view'

export interface GroupName {
  /** Blank when the user typed a slug alone. */
  title: string
  /** Such as 2026-12/night-market. */
  slug: string
}

export interface GroupingAnswer {
  /** As Immich has it after the change, or as before when the album could not be read. */
  view: PostsView
  postId: number
  /** The photos whose tags changed, which "Undo" sends back. */
  changedIds: readonly string[]
  /** What the user has to know. Null when all went well. */
  problem: string | null
}
