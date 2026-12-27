/** The names of a photo's other albums. Null while they are still being read. */
export function OtherAlbums({ names }: { names: string[] | null }) {
  if (names === null) return <p className="other-albums">Checking other albums</p>
  if (names.length === 0) return null
  return <p className="other-albums">Also in {names.join(', ')}</p>
}
