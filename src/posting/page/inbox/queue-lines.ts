import type { PostsView } from '../../wire/models/posts-view'
import type { TurnView } from '../../wire/models/queue-view'
import { GroupContents } from '../group-contents'
import { QueueText } from '../hooks/queueing/queue-text'
import { TurnText } from '../hooks/queueing/turn-text'
import { QueuePlaces } from '../queue-places'
import type { ZonedTimes } from '../zoned-times'
import { InboxLine } from './inbox-line'

const OPEN_QUEUE = { label: 'Open Queue', href: '#/queue' }
const REVIEW_GROUPS = { label: 'Review groups', href: '#/groups' }

/** The lines of the Inbox on the Queue itself, not on a group that is listed anyway. */
export class QueueLines {
  private readonly places: QueuePlaces

  constructor(
    private readonly view: PostsView,
    private readonly times: ZonedTimes,
  ) {
    this.places = new QueuePlaces(view)
  }

  /** That it paused itself, and the group that stays unsent. */
  listUrgent(): InboxLine[] {
    const { pausedBy } = this.view.queue
    if (pausedBy === null) return this.listUnsent()
    const reason = QueueText.describeOwnPause(pausedBy)
    return reason === null ? [] : [new InboxLine('The Queue is paused', reason, OPEN_QUEUE)]
  }

  /** That it is empty, and each group that left it and has no photo in the album. */
  listOther(): InboxLine[] {
    const removals = this.places.listRemovalsOutsideAlbum()
    return [
      ...this.listEmpty(),
      ...removals.map(({ name, reason }) => {
        return new InboxLine(name, QueueText.describeLeaving(reason), OPEN_QUEUE)
      }),
    ]
  }

  private listUnsent(): InboxLine[] {
    const { turn } = this.view.queue
    const [group] = this.places.listQueued()
    if (group === undefined || turn === null || !QueueLines.isUnsent(turn)) return []
    const pictureKey = group.photos[0]?.preparedKey ?? null
    const title = GroupContents.getTitle(group)
    return [new InboxLine(title, TurnText.describeUnsentGroup(turn), OPEN_QUEUE, pictureKey)]
  }

  /** From the end of its last try, so also while a later posting time tries again. */
  private static isUnsent({ outcome, openedAt, troubleSince }: TurnView): boolean {
    if (outcome !== null) return outcome === 'unsent'
    return troubleSince !== null && Date.parse(troubleSince) < Date.parse(openedAt)
  }

  /** There is no date without posting times, and while the Queue is paused. */
  private listEmpty(): InboxLine[] {
    const { postIds, dates } = this.view.queue
    if (postIds.length > 0 || dates.length === 0) return []
    const reason = `Nothing goes out on ${this.times.writeMoment(dates[0])}.`
    return [new InboxLine('The Queue is empty', reason, REVIEW_GROUPS)]
  }
}
