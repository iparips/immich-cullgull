import type { TextKey } from '../../suggestions/models/suggestion'
import type { GroupView, PostsView } from '../../wire/models/posts-view'
import type { SuggestionView } from '../../wire/models/suggestion-view'

/** Does to the view what the server does to a text the user typed. */
export class SavedTextWriter {
  /** A text equal to the view's changes nothing. Any other is the user's, and no longer awaited. */
  static write(view: PostsView, postId: number, key: TextKey, text: string): PostsView {
    const groups = view.groups.map((group) =>
      group.postId === postId ? SavedTextWriter.writeToGroup(group, key, text) : group,
    )
    return { ...view, groups }
  }

  private static writeToGroup(group: GroupView, key: TextKey, text: string): GroupView {
    const shown = SavedTextWriter.findText(group, key)
    if (shown === undefined || shown === text) return group
    const suggestion = group.suggestion && SavedTextWriter.stopAwaiting(group.suggestion, key)
    if (key === null) {
      const reviewed = suggestion && { ...suggestion, isCaptionSuggested: false }
      return { ...group, caption: text, suggestion: reviewed }
    }
    const photos = group.photos.map((photo) =>
      photo.assetId === key ? { ...photo, altText: text, isSuggested: false } : photo,
    )
    return { ...group, photos, suggestion }
  }

  /** Undefined when the group has no such photo any more. */
  private static findText({ caption, photos }: GroupView, key: TextKey): string | undefined {
    return key === null ? caption : photos.find(({ assetId }) => assetId === key)?.altText
  }

  /** A failure is over once nothing is awaited. */
  private static stopAwaiting(suggestion: SuggestionView, key: TextKey): SuggestionView {
    const { awaitedKeys, awaitedCount, state } = suggestion
    if (!awaitedKeys.includes(key)) return suggestion
    const left = awaitedKeys.filter((awaited) => awaited !== key)
    const changed = { ...suggestion, awaitedKeys: left, awaitedCount: awaitedCount - 1 }
    const isOver = state === 'failed' && left.length === 0
    return isOver ? { ...changed, state: 'idle', failure: null } : changed
  }
}
