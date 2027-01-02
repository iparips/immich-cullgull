import type { ReactNode } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'

/** A row for each group, which leads to its page. */
export function GroupList({ groups }: { groups: readonly GroupView[] }): ReactNode {
  return (
    <ul className="groups">
      {groups.map((group) => (
        <li key={group.postId}>
          <a href={`#/groups/${group.postId}`}>
            {GroupContents.getTitle(group)}
            <span data-warns={GroupContents.countTwiceTagged(group) > 0}>
              {GroupContents.describeWithTags(group)}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
