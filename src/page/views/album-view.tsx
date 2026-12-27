import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { useCullSession } from '../hooks/use-cull-session'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import { AlbumGrid } from './grid/album-grid'
import { PhotoView } from './photo/photo-view'
import { CompareView } from './side-by-side/compare-view'
import { ReviewView } from './review/review-view'
import { UndoTrashButton } from './undo-trash-button'

/** Holds the open album's session, and shows one view of it. */
export function AlbumView({ api, album }: { api: PageApi; album: AlbumSummary }) {
  const session = useCullSession(api, album.id)
  return (
    <main className="album">
      <header>
        <h1>{album.name}</h1>
        <a href="/">Choose another album</a>
        {session && <UndoTrashButton session={session} />}
      </header>
      {session?.message && <p role="alert">{session.message}</p>}
      {session ? <AlbumScreen api={api} session={session} /> : <p>Reading photos</p>}
    </main>
  )
}

function AlbumScreen({ api, session }: { api: PageApi; session: CullSession }) {
  const { screen, show, showPhoto, group, viewedId } = useScreen(session)
  const viewed = session.state.album.photos.find(({ id }) => id === viewedId)
  if (screen === 'compare' && group) {
    return (
      <CompareView
        // Leaving a group always drops it, so the number left tells one group from the next.
        key={session.state.groups.length}
        api={api}
        session={session}
        group={group}
        onClose={() => show('grid')}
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
        onShow={showPhoto}
        onCompare={() => show('compare')}
        onClose={() => show('grid')}
      />
    )
  }
  if (screen === 'review') return <ReviewView session={session} onClose={() => show('grid')} />
  return (
    <AlbumGrid
      session={session}
      viewedId={viewedId}
      onCompare={() => show('compare')}
      onReview={() => show('review')}
      onView={showPhoto}
    />
  )
}
