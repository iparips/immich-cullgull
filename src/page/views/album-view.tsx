import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { useCullSession } from '../hooks/use-cull-session'
import { AlbumGrid } from './album-grid'

/** Holds the open album's session. */
export function AlbumView({ api, album }: { api: PageApi; album: AlbumSummary }) {
  const session = useCullSession(api, album.id)
  return (
    <main className="album">
      <header>
        <h1>{album.name}</h1>
        <a href="/">Choose another album</a>
      </header>
      {session?.message && <p role="alert">{session.message}</p>}
      {session ? <AlbumGrid session={session} /> : <p>Reading photos</p>}
    </main>
  )
}
