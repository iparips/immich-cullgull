import type { ServerLimits } from '../../pixelfed/models/server-limits'
import type { GroupView, PostsView } from '../../wire/models/posts-view'
import { AccessLine } from '../access-line'
import { GroupContents } from '../group-contents'
import type { PageAccount } from '../hooks/sending/use-publishing'
import { Quantity } from '../quantity'
import type { ZonedTimes } from '../zoned-times'
import { GroupReasonFinder } from './group-reason-finder'
import { InboxLine } from './inbox-line'

/** Lists everything that needs the user. */
export class InboxLister {
  private readonly finder: GroupReasonFinder

  constructor(
    limits: ServerLimits,
    private readonly times: ZonedTimes,
  ) {
    this.finder = new GroupReasonFinder(limits)
  }

  /** account is null until it is read. */
  listLines(view: PostsView, account: PageAccount | null): InboxLine[] {
    return [
      ...this.listAccess(account),
      ...InboxLister.listLoose(view),
      ...view.groups.flatMap((group) => this.listGroup(group)),
    ]
  }

  private listAccess(account: PageAccount | null): InboxLine[] {
    if (account === null || account.state === 'connected') return []
    const reason = AccessLine.describe(account, this.times)
    const step = { label: 'Connect again', href: null }
    return [new InboxLine(`Access to ${account.server}`, reason, step)]
  }

  private static listLoose(view: PostsView): InboxLine[] {
    const { length } = view.loosePhotos
    if (length === 0) return []
    const title = `${Quantity.write(length, 'photo')} in no group`
    const step = { label: 'Group them', href: '#/ungrouped' }
    return [new InboxLine(title, InboxLister.describeStrays(view), step)]
  }

  /** A photo can have two stray tags, or a group as well, so the sum can pass the number of photos. */
  private static describeStrays({ strayTags, loosePhotos }: PostsView): string | null {
    const sum = strayTags.reduce((total, { photoCount }) => total + photoCount, 0)
    const count = Math.min(sum, loosePhotos.length)
    if (count === 0) return null
    const verb = count === 1 ? 'has' : 'have'
    return `${Quantity.writeNumber(count)} ${verb} a tag that fits no group.`
  }

  private listGroup(group: GroupView): InboxLine[] {
    const reason = this.finder.find(group)
    if (reason === null) return []
    const step = { label: reason.isReview ? 'Review' : 'Open', href: `#/groups/${group.postId}` }
    const pictureKey = group.photos[0]?.preparedKey ?? null
    return [new InboxLine(GroupContents.getTitle(group), reason.text, step, pictureKey)]
  }
}
