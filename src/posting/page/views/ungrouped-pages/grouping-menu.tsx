import type { ReactNode } from 'react'
import { PhotoMenu, type PhotoMenuTarget } from '../../../../shared/photo-grid'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import { Quantity } from '../../quantity'

interface GroupingMenuProps {
  target: PhotoMenuTarget
  groups: readonly GroupView[]
  isChanging: boolean
  onNewGroup: (photoIds: readonly string[]) => void
  onAdd: (group: GroupView, photoIds: readonly string[]) => void
  onLookCloser: (photoId: string) => void
  onClose: () => void
}

/** What can be done with the photos right-clicked. */
export function GroupingMenu(props: GroupingMenuProps): ReactNode {
  const { target, groups, isChanging, onNewGroup, onAdd, onLookCloser, onClose } = props
  const { photoIds, clickedId } = target
  const latestFirst = groups.toSorted((a, b) => b.postId - a.postId)
  const closeAnd = (actFn: () => void) => () => {
    onClose()
    actFn()
  }
  return (
    <PhotoMenu heading={Quantity.write(photoIds.length, 'photo')} {...{ target, onClose }}>
      <button disabled={isChanging} onClick={closeAnd(() => onNewGroup(photoIds))}>
        New group… <kbd>G</kbd>
      </button>
      <ul className="groups-to-join">
        {latestFirst.map((group) => (
          <li key={group.postId}>
            <button
              title={group.tagName}
              disabled={isChanging}
              onClick={closeAnd(() => onAdd(group, photoIds))}
            >
              {`Add to ${GroupContents.getTitle(group)}`}
            </button>
          </li>
        ))}
      </ul>
      <button onClick={closeAnd(() => onLookCloser(clickedId))}>
        Look closer <kbd>Enter</kbd>
      </button>
    </PhotoMenu>
  )
}
