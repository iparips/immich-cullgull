import type { CSSProperties, MouseEvent } from 'react'
import type { PageApi } from '../../../../page-api'
import type { AddableAlbum } from '../../../../wire/models/album-adds/addable-albums'
import type { AlbumMenuTarget } from '../../../hooks/grid/album-menu/album-menu-target'
import { useAlbumMenuList } from '../../../hooks/grid/album-menu/use-album-menu-list'
import { useModal } from '../../../hooks/grid/album-menu/use-modal'
import type { CullSession } from '../../../session/cull-session'
import { countPhotos } from '../../../session/moves/move-report'
import { AlbumMenuChoices } from './album-menu-choices'

interface AlbumMenuProps {
  api: PageApi
  session: CullSession
  openAlbumId: string
  target: AlbumMenuTarget
  onClose: () => void
}

/** Adds the photos right-clicked to the album chosen. */
export function AlbumMenu({ api, session, openAlbumId, target, onClose }: AlbumMenuProps) {
  const dialogRef = useModal()
  const menuList = useAlbumMenuList(api, openAlbumId)
  const { photoIds, x, y } = target
  const heading = `Add ${countPhotos(photoIds.length)}`
  // Its content fills the dialog, so only a press outside has the dialog itself as its target.
  const closeOnPressOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose()
  }
  const addToAlbum = (album: AddableAlbum) => {
    void session.addToAlbum(photoIds, album)
    onClose()
  }
  return (
    <dialog
      ref={dialogRef}
      className="album-menu"
      aria-label={heading}
      style={{ '--pointer-x': `${x}px`, '--pointer-y': `${y}px` } as CSSProperties}
      onClose={onClose}
      onMouseDown={closeOnPressOutside}
    >
      <div className="album-menu-content">
        <h2>{heading}</h2>
        <AlbumMenuChoices menuList={menuList} onChoose={addToAlbum} />
      </div>
    </dialog>
  )
}
