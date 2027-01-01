import { useState } from 'react'
import type { PageApi } from '../../../../page-api'
import type { AddableAlbum } from '../../../../wire/models/album-adds/addable-albums'
import type { NamedAlbum } from '../../../../../shared/wire/models/album-summary'
import { type AlbumMenuTarget, PhotoMenu } from '../../../../../shared/photo-grid'
import { useAlbumMenuList } from '../../../hooks/grid/album-menu/use-album-menu-list'
import { useAlbumTicks } from '../../../hooks/grid/album-menu/use-album-ticks'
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
  const [isNamingAlbum, setIsNamingAlbum] = useState(false)
  const { photoIds } = target
  const { ticks, toggle, hasChanged } = useAlbumTicks(session, openAlbum, photoIds)
  const menuList = useAlbumMenuList(api, ticks.fullIds)
  const heading = `Albums of ${countPhotos(photoIds.length)}`
  const addToAlbum = (album: AddableAlbum) => {
    void session.addToAlbum(photoIds, album)
    onClose()
  }
  const addToNewAlbum = (name: string) => {
    void session.addToNewAlbum(photoIds, name)
    onClose()
  }
  return (
    <PhotoMenu {...{ heading, target, onClose }}>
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
    </PhotoMenu>
  )
}
