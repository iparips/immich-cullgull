import { type ComponentProps, type ReactNode, useState } from 'react'
import type { PageApi } from '../../page-api'
import { TIMELINE_ID } from '../../wire/models/timeline'
import { GridArrangement } from '../hooks/grid/grid-arrangement'
import { useBlurOnClick } from '../hooks/use-blur-on-click'
import { useCullSession } from '../hooks/use-cull-session'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import { AlbumHeader } from './album-header'
import type { ChosenAlbum } from './album-picker'
import { AlbumGrid } from './grid/album-grid'
import { PhotoView } from './photo/photo-view'
import { CompareView } from './side-by-side/compare-view'
import { WeeklyPicksView } from './weekly-picks/weekly-picks-view'

/** Holds the open album's session, and shows one view of it. */
export function AlbumView({ api, album }: { api: PageApi; album: ChosenAlbum }) {
  const session = useCullSession(api, album.id)
  return (
    <main className="album">
      {session ? (
        <AlbumScreen {...{ api, session, album }} />
      ) : (
        <>
          <AlbumHeader name={album.name} hasAlbumsLink />
          <p>Reading photos</p>
        </>
      )}
    </main>
  )
}

interface AlbumScreenProps {
  api: PageApi
  session: CullSession
  album: ChosenAlbum
}

function AlbumScreen({ api, session, album: { id: albumId, name } }: AlbumScreenProps) {
  const { screen, viewedId, comparison, returnPlace, screenshots, ...screens } = useScreen(session)
  useBlurOnClick()
  const [arrangement, setArrangement] = useState(() => GridArrangement.start(albumId))
  const { album, groups } = session.state
  const viewed = album.photos.find(({ id }) => id === viewedId)
  const message = session.message && <p role="alert">{session.message}</p>
  if (screen === 'compare' && comparison) {
    return (
      <>
        <AlbumHeader name={name} hasAlbumsLink={false} />
        {message}
        <CompareView
          // Leaving a group always drops it, so the number left tells one group from the next.
          key={comparison.isGroup ? groups.length : 'selection'}
          {...{ api, session, comparison }}
          onClose={screens.showGrid}
        />
      </>
    )
  }
  if (screen === 'photo' && viewed) {
    return (
      <>
        <AlbumHeader name={name} hasAlbumsLink />
        {message}
        <PhotoView
          key={viewed.id}
          {...{ api, session }}
          photo={viewed}
          listed={album.getListedPhotos(arrangement.filter, viewed.id, arrangement.year)}
          onShow={(photoId) => screens.showPhotos([photoId])}
          onCompare={screens.showGroup}
          onClose={screens.showGrid}
          onArchived={(nextId) => screens.replaceViewed(viewed.id, nextId)}
        />
      </>
    )
  }
  if (screen === 'weekly-picks') {
    const view = { api, session, screenshots, onClose: screens.closeWeeklyPicks }
    return <WeeklyPicksScreen {...{ name, message, view }} />
  }
  return (
    <>
      <AlbumHeader name={name} hasAlbumsLink />
      <AlbumGrid
        {...{ api, session, viewedId, arrangement, returnPlace }}
        openAlbum={{ id: albumId, name }}
        onArrange={setArrangement}
        // The timeline can be the whole library, so only a group's rest or the culled go.
        canDeleteUnpicked={albumId !== TIMELINE_ID}
        onLeave={screens.keepGridPlace}
        onCompare={screens.showGroup}
        onView={screens.showPhotos}
        startSelectedIds={screens.startSelectedIds}
        onSummarise={screens.showWeeklyPicks}
      />
    </>
  )
}

interface WeeklyPicksScreenProps {
  name: string
  message: ReactNode
  view: ComponentProps<typeof WeeklyPicksView>
}

function WeeklyPicksScreen({ name, message, view }: WeeklyPicksScreenProps) {
  return (
    <>
      <AlbumHeader name={name} hasAlbumsLink />
      {message}
      <WeeklyPicksView {...view} />
    </>
  )
}
