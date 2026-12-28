import type { ReactNode } from 'react'
import type { PageApi } from '../../page-api'
import { TIMELINE_ID } from '../../wire/models/timeline'
import type { AlbumNavigation } from '../hooks/address/use-page-address'
import { useBlurOnClick } from '../hooks/use-blur-on-click'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import { AlbumHeader } from './album-header'
import { AlbumGrid } from './grid/album-grid'
import { PhotoView } from './photo/photo-view'
import { CompareView } from './side-by-side/compare-view'
import { WeeklyPicksView } from './weekly-picks/weekly-picks-view'

interface AlbumScreenProps {
  api: PageApi
  session: CullSession
  navigation: AlbumNavigation
  /** "Album" until it is known. */
  name: string
}

/** The view of the album that its address names. */
export function AlbumScreen({ api, session, navigation, name }: AlbumScreenProps) {
  const { view, comparison, navigator, ...screen } = useScreen(session, navigation)
  useBlurOnClick()
  const { address, notice } = navigation
  const { arrangement, albumId } = address
  const framed = { name, message: session.message }
  // Another view shows before the browser paints.
  if (view.kind === 'missing') return null
  if (comparison) {
    return (
      <FramedView {...framed} hasAlbumsLink={false}>
        <CompareView
          key={screen.comparisonKey}
          {...{ api, session, comparison }}
          onClose={() => navigator.showGrid()}
        />
      </FramedView>
    )
  }
  if (view.kind === 'photo') {
    const { photo } = view
    return (
      <FramedView {...framed} hasAlbumsLink>
        <PhotoView
          key={photo.id}
          {...{ api, session, photo }}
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
        {...{ api, session, arrangement, notice }}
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
