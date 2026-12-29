import { type CSSProperties, type MouseEvent, useState } from 'react'
import type { PageApi } from '../../../../page-api'
import type { AddableAlbum } from '../../../../wire/models/album-adds/addable-albums'
import type { NamedAlbum } from '../../../../../shared/wire/models/album-summary'
import type { AlbumMenuTarget } from '../../../hooks/grid/album-menu/album-menu-target'
import { useAlbumMenuList } from '../../../hooks/grid/album-menu/use-album-menu-list'
import { useAlbumTicks } from '../../../hooks/grid/album-menu/use-album-ticks'
import { useModal } from '../../../hooks/grid/album-menu/use-modal'
import type { CullSession } from '../../../session/cull-session'
import { countPhotos } from '../../../session/moves/move-report'
import { AlbumMenuChoices } from './album-menu-choices'
import { NewAlbumForm } from './new-album-form'
import { TickedAlbums } from './ticked-albums'

interface AlbumMenuProps {
  api: PageApi
  session: CullSession
  openAlbum: NamedAlbum
  target: AlbumMenuTarget
  onClose: () => void
}

/** The albums of the photos right-clicked: those to take them out of, and those to add them to. */
export function AlbumMenu({ api, session, openAlbum, target, onClose }: AlbumMenuProps) {
  const dialogRef = useModal()
  const [isNamingAlbum, setIsNamingAlbum] = useState(false)
  const { photoIds, x, y } = target
  const { ticks, toggle, hasChanged } = useAlbumTicks(session, openAlbum, photoIds)
  const menuList = useAlbumMenuList(api, ticks.fullIds)
  const heading = `Albums of ${countPhotos(photoIds.length)}`
  // Its content fills the dialog, so only a press outside has the dialog itself as its target.
  const closeOnPressOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose()
  }
  const addToAlbum = (album: AddableAlbum) => {
    void session.addToAlbum(photoIds, album)
    onClose()
  }
  const addToNewAlbum = (name: string) => {
    void session.addToNewAlbum(photoIds, name)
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
        {isNamingAlbum ? (
          <NewAlbumForm initialName={menuList.nameText} onCreate={addToNewAlbum} />
        ) : (
          <>
            <TickedAlbums
              {...{ session, ticks }}
              getAccessFn={menuList.getAccess}
              onToggle={(row) => void toggle(row)}
            />
            <AlbumMenuChoices
              menuList={menuList}
              isChanging={(albumId) => session.changingAlbums.has(albumId)}
              onChoose={addToAlbum}
              onNewAlbum={() => setIsNamingAlbum(true)}
            />
          </>
        )}
        {hasChanged && session.message && <p role="alert">{session.message}</p>}
      </div>
    </dialog>
  )
}
