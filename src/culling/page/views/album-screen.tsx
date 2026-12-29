import type { MouseEventHandler, ReactNode } from 'react'
import type { PageApi } from '../../page-api'
import { TIMELINE_ID } from '../../../shared/wire/models/timeline'
import type { AlbumNavigation } from '../hooks/address/use-page-address'
import { useReplacedAddress } from '../hooks/address/use-replaced-address'
import { useAlbumMenu } from '../hooks/grid/album-menu/use-album-menu'
import { useBlurOnClick } from '../hooks/use-blur-on-click'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import { AlbumHeader } from './album-header'
import { AlbumGrid } from './grid/album-grid'
import { AlbumMenu } from './grid/album-menu/album-menu'
import { PhotoScreen } from './photo/photo-screen'
import { CompareView } from './side-by-side/compare-view'
import { WeeklyPicksView } from './weekly-picks/weekly-picks-view'

const NONE_SELECTED: ReadonlySet<string> = new Set()

interface AlbumScreenProps {
  api: PageApi
  session: CullSession
  navigation: AlbumNavigation
  /** "Album" until it is known. */
  name: string
}

/**
 * The view of the album that its address names. The menu of an opened photo is held here, since
 * taking the photo out of the album opens another view, and the menu stays to add it elsewhere.
 */
export function AlbumScreen(props: AlbumScreenProps) {
  const { api, session, navigation, name } = props
  const { target, handleContextMenu, close } = useAlbumMenu(NONE_SELECTED)
  const openAlbum = { id: navigation.address.albumId, name }
  return (
    <>
      <ShownView {...props} onPhotoMenu={handleContextMenu} />
      {target && <AlbumMenu {...{ api, session, openAlbum, target }} onClose={close} />}
    </>
  )
}

interface ShownViewProps extends AlbumScreenProps {
  /** For the photos of every view but the grid, which has a menu for those selected. */
  onPhotoMenu: MouseEventHandler
}

function ShownView({ api, session, navigation, name, onPhotoMenu }: ShownViewProps) {
  const shown = useReplacedAddress(navigation, session.replacedPhotos)
  const { view, comparison, navigator, ...screen } = useScreen(session, shown)
  useBlurOnClick()
  const { arrangement, albumId } = shown.address
  const framed = { name, message: session.message }
  // Another view shows before the browser paints.
  if (view.kind === 'missing') return null
  if (comparison) {
    return (
      <FramedView {...framed} hasAlbumsLink={false}>
        <CompareView
          key={screen.comparisonKey}
          {...{ api, session, comparison, onPhotoMenu }}
          onClose={() => navigator.showGrid()}
        />
      </FramedView>
    )
  }
  if (view.kind === 'photo') {
    const { photo } = view
    return (
      <FramedView {...framed} hasAlbumsLink>
        <PhotoScreen
          // An edit draws the photo anew, so the view starts again with its new picture.
          key={`${photo.id} ${photo.pictureVersion}`}
          {...{ api, session, photo, onPhotoMenu }}
          listed={session.state.album.getListedPhotos(arrangement.filter, photo.id)}
          onShow={(photoId) => navigator.showPhotos([photoId])}
          onCompare={(groupId) => navigator.showGroup(groupId)}
          onClose={() => navigator.showGrid()}
        />
      </FramedView>
    )
  }
  if (view.kind === 'weekly-picks') {
    const { screenshots } = view
    return (
      <FramedView {...framed} hasAlbumsLink>
        <WeeklyPicksView {...{ api, session, screenshots }} onClose={() => navigator.closeView()} />
      </FramedView>
    )
  }
  return (
    <>
      <AlbumHeader name={name} hasAlbumsLink />
      <AlbumGrid
        {...{ api, session, arrangement, notice: shown.notice }}
        openAlbum={{ id: albumId, name }}
        viewedId={screen.viewedId}
        returnPlace={screen.returnPlace}
        startSelectedIds={screen.startSelectedIds}
        // The timeline can be the whole library, so only a group's rest or the culled go.
        canDeleteUnpicked={albumId !== TIMELINE_ID}
        onArrange={(changed) => navigator.arrange(changed)}
        onLeave={screen.keepGridPlace}
        onCompare={(groupId) => navigator.showGroup(groupId)}
        onView={(photoIds) => navigator.showPhotos(photoIds)}
        onSummarise={screen.summarise}
      />
    </>
  )
}

interface FramedViewProps {
  name: string
  message: string | null
  hasAlbumsLink: boolean
  children: ReactNode
}

/** The heading and the session's message, above any view but the grid. */
function FramedView({ name, message, hasAlbumsLink, children }: FramedViewProps) {
  return (
    <>
      <AlbumHeader name={name} hasAlbumsLink={hasAlbumsLink} />
      {message && <p role="alert">{message}</p>}
      {children}
    </>
  )
}
