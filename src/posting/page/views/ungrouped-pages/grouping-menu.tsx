import type { ReactNode } from 'react'
import { PhotoMenu, type PhotoMenuTarget } from '../../../../shared/photo-grid'
import { Quantity } from '../../quantity'

interface GroupingMenuProps {
  target: PhotoMenuTarget
  onLookCloser: (photoId: string) => void
  onClose: () => void
}

/** What can be done with the photos right-clicked. */
export function GroupingMenu({ target, onLookCloser, onClose }: GroupingMenuProps): ReactNode {
  const { photoIds, clickedId } = target
  const lookCloser = () => {
    onClose()
    onLookCloser(clickedId)
  }
  return (
    <PhotoMenu heading={Quantity.write(photoIds.length, 'photo')} {...{ target, onClose }}>
      <button onClick={lookCloser}>
        Look closer <kbd>Enter</kbd>
      </button>
    </PhotoMenu>
  )
}
