import { type MouseEvent, useState } from 'react'
import { findPhotoId } from '../use-photo-list'
import { PhotoMenuTarget } from './photo-menu-target'

/** Neither the selection nor the focus moves, so that closing the menu leaves the grid as it was. */
export function usePhotoMenu(selectedIds: ReadonlySet<string>) {
  const [target, setTarget] = useState<PhotoMenuTarget | null>(null)
  const handleContextMenu = (event: MouseEvent) => {
    const photoId = findPhotoId(event.target as Element)
    if (photoId === null) return
    event.preventDefault()
    const pointer = { x: event.clientX, y: event.clientY }
    setTarget(PhotoMenuTarget.build(photoId, selectedIds, pointer))
  }
  return { target, handleContextMenu, close: () => setTarget(null) }
}
