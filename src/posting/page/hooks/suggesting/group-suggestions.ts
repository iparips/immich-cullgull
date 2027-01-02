import type { GroupProgress } from '../../../wire/models/group-progress'
import type { GroupView, PostsView } from '../../../wire/models/posts-view'

/** How many texts Mistral still has to write for each group, as the server told it last. */
export class GroupSuggestions {
  private readonly countByPostId: ReadonlyMap<number, number>

  constructor(progress: readonly GroupProgress[]) {
    this.countByPostId = new Map(progress.map(({ postId, awaitedCount }) => [postId, awaitedCount]))
  }

  /** False once a text of the view was written, or a group's writing started or ended. */
  hasProgressOf({ groups }: PostsView): boolean {
    return groups.every(
      (group) => this.countByPostId.get(group.postId) === GroupSuggestions.countAwaited(group),
    )
  }

  /** Undefined when the group is not being written. */
  private static countAwaited({ suggestion }: GroupView): number | undefined {
    return suggestion?.state === 'writing' ? suggestion.awaitedCount : undefined
  }
}
