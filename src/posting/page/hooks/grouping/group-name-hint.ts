import type { TagPattern } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import { Quantity } from '../../quantity'
import type { GroupNameState } from './use-group-name'

/** What the dialog says under the slug. */
export class GroupNameHint {
  constructor(
    private readonly pattern: TagPattern,
    private readonly photoCount: number,
  ) {}

  /** group is the one that has the tag already. Null when there is nothing to say yet. */
  describe(name: GroupNameState, group: GroupView | undefined): string | null {
    if (group) return GroupNameHint.describeTagInUse(group)
    if (name.tagName === null) return this.describeUnfit(name)
    return `Tags ${this.photoCount === 1 ? 'it' : 'them'} ${name.tagName} in Immich`
  }

  private describeUnfit({ title, slug }: GroupNameState): string | null {
    if (slug.trim() === '' && title.trim() === '') return null
    return slug.trim() === '' && this.leavesNoSlug(title)
      ? 'Type a slug too: this title has no letter or number.'
      : `A slug looks like ${this.pattern.exampleSlug}.`
  }

  /** In any month. */
  private leavesNoSlug(title: string): boolean {
    return this.pattern.buildSlug(title, new Date()) === ''
  }

  private static describeTagInUse(group: GroupView): string {
    const count = Quantity.write(group.photos.length, 'photo')
    return `${GroupContents.getTitle(group)} has this tag already, with ${count}.`
  }
}
