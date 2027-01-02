import type { AccountRepository } from '../accounts'
import type { PixelfedAccount } from '../accounts/models/pixelfed-account'
import { PostingRefusal } from '../models/posting-refusal'
import type { PixelfedSession } from '../pixelfed/models/pixelfed-session'
import type { PostsViewReader } from '../posts-view'
import { PostChecker } from '../rules'
import type { GroupView } from '../wire/models/posts-view'
import type { ConfirmedPost } from './models/confirmed-post'
import type { ContentPhoto } from './models/content-photo'
import { PlannedPhoto } from './models/planned-photo'
import { PostContent } from './models/post-content'
import { PublishPlan } from './models/publish-plan'
import { PublishRefusal } from './models/publish-refusal'

const OTHER_ACCOUNT = 'Another account is connected now. Reload the page, then publish again.'
const OTHER_PHOTOS =
  'The photos have changed since this page showed them. Check them, then publish again.'
const NO_ACCESS = 'Connect your Pixelfed account again, then publish.'
const OTHER_TEXT = 'This group changed just now. Check it, then publish again.'

/**
 * Checks that a group may go to Pixelfed, as the database holds it. Each method throws
 * PostingRefusal.
 *
 * Externals:
 * - Posting database: reads
 */
export class PublishGuard {
  constructor(
    private readonly viewReader: PostsViewReader,
    private readonly accounts: AccountRepository,
    private readonly nowFn: () => number,
  ) {}

  /** The account comes first, since there are no groups to find without one. */
  refuseOtherPhotos(postId: number, confirmed: ConfirmedPost): void {
    const account = this.accounts.find()
    if (account === null || !confirmed.isFor(account)) throw new PostingRefusal(OTHER_ACCOUNT)
    const content = PostContent.buildFrom(this.findOpenGroup(postId), account.limits)
    if (!content.hasPhotosOf(confirmed.content)) throw new PostingRefusal(OTHER_PHOTOS)
  }

  /**
   * Throws PostingRefusal when it is locked, and PublishRefusal when a problem stops it. Asks
   * nothing of the access.
   */
  refuseUnready(postId: number): void {
    const group = this.findOpenGroup(postId)
    const account = this.accounts.find()
    if (account !== null) PublishGuard.refuseProblem(group, account)
  }

  /**
   * A refusal for the access or a problem is a PublishRefusal. Null for confirmed when nobody is at
   * the page.
   */
  check(
    postId: number,
    session: PixelfedSession | null,
    confirmed: ConfirmedPost | null,
  ): PublishPlan {
    const account = this.accounts.find()
    if (account === null || session === null || this.isExpired(account)) {
      throw new PublishRefusal('access', NO_ACCESS)
    }
    if (session.server !== account.server || confirmed?.isFor(account) === false) {
      throw new PublishRefusal('access', OTHER_ACCOUNT)
    }
    const group = this.findOpenGroup(postId)
    const content = PostContent.buildFrom(group, account.limits)
    PublishGuard.refuseProblem(group, account)
    if (confirmed?.content.isSameAs(content) === false) throw new PostingRefusal(OTHER_TEXT)
    const photos = content.photos.map((photo) => this.planPhoto(photo))
    return new PublishPlan(account, session, content.caption, photos)
  }

  private isExpired({ expiresAt }: PixelfedAccount): boolean {
    return Date.parse(expiresAt) <= this.nowFn()
  }

  private findOpenGroup(postId: number): GroupView {
    const group = this.viewReader.read().groups.find((view) => view.postId === postId)
    if (!group) throw PostingRefusal.notHere()
    if (group.delivery !== null && group.delivery.state !== 'failed') throw PostingRefusal.locked()
    return group
  }

  private planPhoto(content: ContentPhoto): PlannedPhoto {
    const photo = this.viewReader.findPhoto(content.preparedKey)
    if (photo === null) throw PostingRefusal.notHere()
    return new PlannedPhoto(content, photo.found, photo.maxBytes)
  }

  private static refuseProblem(group: GroupView, { limits }: PixelfedAccount): void {
    const [problem] = new PostChecker(limits).findProblems(group)
    if (problem) throw new PublishRefusal('group', problem)
  }
}
