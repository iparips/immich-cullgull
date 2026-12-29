import { useMemo, useState } from 'react'
import type { NamedAlbum } from '../../../../../shared/wire/models/album-summary'
import type { CullSession } from '../../../session/cull-session'
import { type AlbumTick, AlbumTicks, type TakenOut } from './album-ticks'

function addPhotos(takenOut: TakenOut, album: NamedAlbum, addedIds: readonly string[]): TakenOut {
  const photoIds = [...new Set([...(takenOut.get(album.id)?.photoIds ?? []), ...addedIds])]
  return new Map([...takenOut, [album.id, { album, photoIds }]])
}

/** hasChanged is true once this menu has ticked or unticked something. */
export function useAlbumTicks(
  session: CullSession,
  openAlbum: NamedAlbum,
  photoIds: readonly string[],
) {
  const [takenOut, setTakenOut] = useState<TakenOut>(new Map())
  const ticks = useMemo(
    () => AlbumTicks.build(session, openAlbum, photoIds, takenOut),
    [session, openAlbum, photoIds, takenOut],
  )
  const toggle = async ({ album, isTicked, heldIds, takenOutIds }: AlbumTick) => {
    if (!isTicked) return session.putBackInAlbum(takenOutIds, album)
    // Before the answer too, or the row would leave the list for a moment, and lose the focus.
    setTakenOut((old) => addPhotos(old, album, []))
    const removedIds = await session.removeFromAlbum(heldIds, album)
    setTakenOut((old) => addPhotos(old, album, removedIds))
  }
  return { ticks, toggle, hasChanged: takenOut.size > 0 }
}
