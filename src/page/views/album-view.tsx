import { useState } from 'react'
import type { PageApi } from '../../page-api'
import { NO_ALBUM_ID } from '../../wire/models/no-album'
import { useCullSession } from '../hooks/use-cull-session'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import type { ChosenAlbum } from './album-picker'
import { AlbumGrid } from './grid/album-grid'
import { PhotoView } from './photo/photo-view'
import { CompareView } from './side-by-side/compare-view'
import { UndoTrashButton } from './undo-trash-button'

/** Holds the open album's session, and shows one view of it. */
export function AlbumView({ api, album }: { api: PageApi; album: ChosenAlbum }) {
  const session = useCullSession(api, album.id)
  return (
    <main className="album">
      <header>
        <h1>{album.name}</h1>
        <a href="/">Choose another album</a>
        {session && <UndoTrashButton session={session} />}
      </header>
      {session?.message && <p role="alert">{session.message}</p>}
      {session ? <AlbumScreen {...{ api, session, album }} /> : <p>Reading photos</p>}
    </main>
  )
}

interface AlbumScreenProps {
  api: PageApi
  session: CullSession
  album: ChosenAlbum
}

function AlbumScreen({ api, session, album: { id: albumId } }: AlbumScreenProps) {
  const { screen, viewedId, comparison, ...screens } = useScreen(session)
  const [isUnpickedOnly, setIsUnpickedOnly] = useState(false)
  const [year, setYear] = useState<number | null>(null)
  const { album, groups } = session.state
  const viewed = album.photos.find(({ id }) => id === viewedId)
  if (screen === 'compare' && comparison) {
    return (
      <CompareView
        // Leaving a group always drops it, so the number left tells one group from the next.
        key={comparison.isGroup ? groups.length : 'selection'}
        api={api}
        session={session}
        comparison={comparison}
        onClose={screens.showGrid}
      />
    )
  }
  if (screen === 'photo' && viewed) {
    return (
      <PhotoView
        key={viewed.id}
        api={api}
        session={session}
        photo={viewed}
        listed={album.getListedPhotos(isUnpickedOnly, viewed.id, year)}
        onShow={(photoId) => screens.showPhotos([photoId])}
        onCompare={screens.showGroup}
        onClose={screens.showGrid}
      />
    )
  }
  return (
    <AlbumGrid
      session={session}
      viewedId={viewedId}
      isUnpickedOnly={isUnpickedOnly}
      year={year}
      onYearChange={setYear}
      // Photos in no album can be the bulk of a library, so only a group's rest or the culled go.
      canDeleteUnpicked={albumId !== NO_ALBUM_ID}
      onCompare={screens.showGroup}
      onView={screens.showPhotos}
      onToggleUnpicked={() => setIsUnpickedOnly(!isUnpickedOnly)}
    />
  )
}
