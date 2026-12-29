import type { NamedAlbum } from '../../../shared/wire/models/album-summary'

/** A photo's other albums, on one line. Null while they are still being read. */
export function OtherAlbums({ albums }: { albums: readonly NamedAlbum[] | null }) {
  if (albums === null) return <p className="other-albums">Checking other albums</p>
  if (albums.length === 0) return null
  const joinedNames = albums.map(({ name }) => name).join(', ')
  return (
    <p className="other-albums" title={joinedNames}>
      Also in {joinedNames}
    </p>
  )
}
