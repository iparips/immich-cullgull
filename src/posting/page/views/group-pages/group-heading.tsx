import type { ReactNode } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import { Quantity } from '../../quantity'

interface GroupHeadingProps {
  group: GroupView
  /** Such as 1 of 3 groups to review. Null when it is not to review. */
  reviewPlace: string | null
  selectedCount: number
  /** Null when there is nothing to take out, or it has to wait. */
  takeOutFn: (() => void) | null
  refreshButton: ReactNode
}

/** What the group is called and holds, with what can be done to it as a whole. */
export function GroupHeading(props: GroupHeadingProps): ReactNode {
  const { group, reviewPlace, selectedCount, takeOutFn, refreshButton } = props
  return (
    <div className="group-heading">
      <div>
        <h2>{GroupContents.getTitle(group)}</h2>
        <p className="quiet">
          {GroupContents.describe(group)}
          {reviewPlace !== null && `, ${reviewPlace}`}
          {selectedCount > 0 && `, ${Quantity.writeNumber(selectedCount)} selected`}
        </p>
      </div>
      <div className="buttons">
        <button disabled={takeOutFn === null} onClick={takeOutFn ?? undefined}>
          Take out of the group <kbd>U</kbd>
        </button>
        {refreshButton}
      </div>
    </div>
  )
}
