import type { GroupingAnswer, GroupName } from '../../../wire/models/grouping'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import { GroupingNoticeText } from './grouping-notice-text'

export interface GroupingReport {
  /** Null when nothing changed. */
  text: string | null
  problem: string | null
}

interface UndoableGrouping {
  postId: number
  groupName: string
  changedIds: readonly string[]
}

/** The change made last, as the notice reports it, and what "Undo" would take back. */
export class LatestChange {
  static readonly none = new LatestChange(null, null)

  private constructor(
    readonly report: GroupingReport | null,
    readonly undoable: UndoableGrouping | null,
  ) {}

  static buildMade(answer: GroupingAnswer, name: GroupName): LatestChange {
    // Not in the view when the album could not be read after the change.
    const group = answer.view.groups.find(({ postId }) => postId === answer.postId)
    const groupName = group ? GroupContents.getTitle(group) : name.title || name.slug
    const hasOldText = group !== undefined && LatestChange.hasText(group)
    const { length } = answer.changedIds
    const text = GroupingNoticeText.describeMade(groupName, length, hasOldText)
    return LatestChange.buildUndoable(answer, groupName, text)
  }

  static buildAdded(answer: GroupingAnswer, group: GroupView): LatestChange {
    const groupName = GroupContents.getTitle(group)
    const text = GroupingNoticeText.describeAdded(groupName, answer.changedIds.length)
    return LatestChange.buildUndoable(answer, groupName, text)
  }

  static buildTakenOut(answer: GroupingAnswer, group: GroupView): LatestChange {
    const groupName = GroupContents.getTitle(group)
    const text = GroupingNoticeText.describeTakenOut(groupName, answer.changedIds.length)
    return new LatestChange(LatestChange.buildReport(answer, text), null)
  }

  static buildUndone(answer: GroupingAnswer, groupName: string): LatestChange {
    const text = GroupingNoticeText.describeUndone(groupName, answer.changedIds.length)
    return new LatestChange(LatestChange.buildReport(answer, text), null)
  }

  /** A refused change leaves the one before in place, and "Undo" with it. */
  withRefusal(problem: string): LatestChange {
    const text = this.undoable && this.report ? this.report.text : null
    return new LatestChange({ text, problem }, this.undoable)
  }

  private static buildUndoable(
    answer: GroupingAnswer,
    groupName: string,
    text: string,
  ): LatestChange {
    const { postId, changedIds } = answer
    const undoable = changedIds.length === 0 ? null : { postId, groupName, changedIds }
    return new LatestChange(LatestChange.buildReport(answer, text), undoable)
  }

  private static buildReport({ changedIds, problem }: GroupingAnswer, text: string) {
    return { text: changedIds.length === 0 ? null : text, problem }
  }

  private static hasText({ caption, photos }: GroupView): boolean {
    return caption !== '' || photos.some(({ altText }) => altText !== '')
  }
}
