import type { PageApi } from '../../page-api'
import type { AlbumNavigation } from '../hooks/address/use-page-address'
import { useAlbumName } from '../hooks/albums/use-album-name'
import { useCullSession } from '../hooks/use-cull-session'
import { AlbumHeader } from './album-header'
import { AlbumScreen } from './album-screen'

interface AlbumViewProps {
  api: PageApi
  navigation: AlbumNavigation
  /** Null when the album was not chosen in the list, as after a reload. */
  knownName: string | null
}

/** Holds the open album's session, and shows one view of it. */
export function AlbumView({ api, navigation, knownName }: AlbumViewProps) {
  const session = useCullSession(api, navigation.address.albumId)
  const name = useAlbumName(api, navigation, knownName) ?? 'Album'
  return (
    <main className="album">
      {session?.isAlbumRead ? (
        <AlbumScreen {...{ api, session, navigation, name }} />
      ) : (
        <>
          <AlbumHeader name={name} hasAlbumsLink />
          {session ? <p role="alert">{session.message}</p> : <p>Reading photos</p>}
        </>
      )}
    </main>
  )
}
