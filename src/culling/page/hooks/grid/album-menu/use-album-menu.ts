import { type MouseEvent, useState } from 'react'
import { findPhotoId } from '../../../../../shared/photo-grid'
import { AlbumMenuTarget } from './album-menu-target'

/** Neither the selection nor the focus moves, so that closing the menu leaves the grid as it was. */
export function useAlbumMenu(selectedIds: ReadonlySet<string>) {
  const [target, setTarget] = useState<AlbumMenuTarget | null>(null)
  const handleContextMenu = (event: MouseEvent) => {
    const photoId = findPhotoId(event.target as Element)
    if (photoId === null) return
    event.preventDefault()
    const pointer = { x: event.clientX, y: event.clientY }
    setTarget(AlbumMenuTarget.build(photoId, selectedIds, pointer))
  }
  return { target, handleContextMenu, close: () => setTarget(null) }
}
