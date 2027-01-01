import type { GroupView } from '../wire/models/posts-view'
import { Quantity } from './quantity'

/** What a group holds, in a line. */
export class GroupContents {
  /** Such as 5 photos, 1 video left out. */
  static describe({ photos, videoCount }: GroupView): string {
    return GroupContents.join([
      Quantity.write(photos.length, 'photo'),
      GroupContents.describeVideos(videoCount),
    ])
  }

  /** Such as 5 photos, one has two tags, 1 video left out. */
  static describeWithTags(group: GroupView): string {
    return GroupContents.join([
      Quantity.write(group.photos.length, 'photo'),
      GroupContents.describeTags(GroupContents.countTwiceTagged(group)),
      GroupContents.describeVideos(group.videoCount),
    ])
  }

  static countTwiceTagged({ photos }: GroupView): number {
    return photos.filter(({ otherTags }) => otherTags.length > 0).length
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
