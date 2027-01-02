import type { GroupView } from '../../../wire/models/posts-view'
import { useSending } from '../sending/use-sending'
import type { Posts } from '../use-posts'

export interface Suggesting {
  /** Until the server answers. */
  isSending: boolean
  /** What the server refused last. */
  refusal: string | null
  /** Asks for what is missing after a failure, and for every text otherwise. */
  suggest: () => void
  undo: () => void
}

export function useSuggesting(posts: Posts, { postId, suggestion }: GroupView): Suggesting {
  const { run, ...sending } = useSending()
  const isAgain = suggestion?.state === 'failed'
  return {
    ...sending,
    suggest: () => run(posts.suggest(postId, isAgain)),
    undo: () => run(posts.undoSuggestion(postId)),
  }
}
