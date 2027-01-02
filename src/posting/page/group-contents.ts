import type { GroupView } from '../wire/models/posts-view'
import { Quantity } from './quantity'

/** What a group holds, in a line. */
export class GroupContents {
  /** What the group is called. Its tag without cullgull/ when it has no title. */
  static getTitle({ title, name }: Pick<GroupView, 'title' | 'name'>): string {
    return title ?? name
  }

  /** Such as 5 photos, 1 video left out. Starts with the name when the group shows a title. */
  static describe(group: GroupView): string {
    return GroupContents.join([
      GroupContents.findNameUnderTitle(group),
      Quantity.write(group.photos.length, 'photo'),
      GroupContents.describeVideos(group.videoCount),
    ])
  }

  /** Such as 5 photos, one has two tags, 1 video left out. Starts as describe does. */
  static describeWithTags(group: GroupView): string {
    return GroupContents.join([
      GroupContents.findNameUnderTitle(group),
      Quantity.write(group.photos.length, 'photo'),
      GroupContents.describeTags(GroupContents.countTwiceTagged(group)),
      GroupContents.describeVideos(group.videoCount),
    ])
  }

  static countTwiceTagged({ photos }: GroupView): number {
    return photos.filter(({ otherTags }) => otherTags.length > 0).length
  }

  /** While it is being published, or may have been. */
  static isLocked({ delivery }: GroupView): boolean {
    return delivery?.state === 'publishing' || delivery?.state === 'unknown'
  }

  private static findNameUnderTitle({ title, name }: GroupView): string | null {
    return title === null ? null : name
  }

  private static describeTags(count: number): string | null {
    if (count === 0) return null
    return count === 1 ? 'one has two tags' : `${count} have two tags`
  }

  private static describeVideos(count: number): string | null {
    return count === 0 ? null : `${Quantity.write(count, 'video')} left out`
  }

  private static join(parts: (string | null)[]): string {
    return parts.filter((part) => part !== null).join(', ')
  }
}
