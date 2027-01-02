import type { ReactNode } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import { DeliveryLine } from '../sending/delivery-line'

/** A row for each group, which leads to its page. */
export function GroupList({ groups }: { groups: readonly GroupView[] }): ReactNode {
  return (
    <ul className="groups">
      {groups.map((group) => (
        <li key={group.postId}>
          <a href={`#/groups/${group.postId}`}>
            {GroupContents.getTitle(group)}
            <div>
              <span data-warns={GroupContents.countTwiceTagged(group) > 0}>
                {GroupContents.describeWithTags(group)}
              </span>
              {group.delivery && (
                <span data-warns={group.delivery.state !== 'publishing'}>
                  {`, ${DeliveryLine.describeShortly(group.delivery)}`}
                </span>
              )}
            </div>
          </a>
        </li>
      ))}
    </ul>
  )
}
