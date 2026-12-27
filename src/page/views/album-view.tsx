import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { useCullSession } from '../hooks/use-cull-session'
import { useScreen } from '../hooks/use-screen'
import type { CullSession } from '../session/cull-session'
import { AlbumGrid } from './grid/album-grid'
import { CompareView } from './side-by-side/compare-view'
import { ReviewView } from './review/review-view'

/** Holds the open album's session, and shows one view of it. */
export function AlbumView({ api, album }: { api: PageApi; album: AlbumSummary }) {
  const session = useCullSession(api, album.id)
  return (
    <main className="album">
      <header>
        <h1>{album.name}</h1>
        <a href="/">Choose another album</a>
      </header>
      {session?.message && <p role="alert">{session.message}</p>}
      {session ? <AlbumScreen api={api} session={session} /> : <p>Reading photos</p>}
    </main>
  )
}

function AlbumScreen({ api, session }: { api: PageApi; session: CullSession }) {
  const { screen, setScreen, group } = useScreen(session)
  if (screen === 'compare' && group) {
    return (
      <CompareView
        // Leaving a group always drops it, so the number left tells one group from the next.
        key={session.state.groups.length}
        api={api}
        session={session}
        group={group}
        onClose={() => setScreen('grid')}
      />
    )
  }
  if (screen === 'review') return <ReviewView session={session} onClose={() => setScreen('grid')} />
  return (
    <AlbumGrid
      session={session}
      onCompare={() => setScreen('compare')}
      onReview={() => setScreen('review')}
    />
  )
}
