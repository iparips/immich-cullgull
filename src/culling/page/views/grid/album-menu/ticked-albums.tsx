import type { AlbumTick, AlbumTicks } from '../../../hooks/grid/album-menu/album-ticks'
import type { AlbumAccess } from '../../../hooks/grid/album-menu/use-album-menu-list'
import type { CullSession } from '../../../session/cull-session'

interface TickedAlbumsProps {
  session: CullSession
  ticks: AlbumTicks
  getAccessFn: (albumId: string) => AlbumAccess
  onToggle: (row: AlbumTick) => void
}

/** Null when the ticked albums say it all. */
function describeRest(session: CullSession, { rows }: AlbumTicks): string | null {
  if (session.hasOtherAlbumsFailed) return 'The other albums could not be read. Reload the page.'
  if (session.otherAlbums === null) return 'Reading the other albums'
  return rows.length === 0 ? 'In no album' : null
}

/** The albums the photos are in. Unticking one takes them out, and ticking it again puts them back. */
export function TickedAlbums({ session, ticks, getAccessFn, onToggle }: TickedAlbumsProps) {
  const rest = describeRest(session, ticks)
  return (
    <>
      <h3>In these albums</h3>
      <div className="ticked-albums">
        <ul>
          {ticks.rows.map((row) => (
            <TickedAlbum
              key={row.album.id}
              row={row}
              access={getAccessFn(row.album.id)}
              onToggle={() => onToggle(row)}
            />
          ))}
        </ul>
        {rest && <p>{rest}</p>}
      </div>
    </>
  )
}

interface TickedAlbumProps {
  row: AlbumTick
  access: AlbumAccess
  onToggle: () => void
}

function TickedAlbum({ row, access, onToggle }: TickedAlbumProps) {
  const isLocked = access === 'locked'
  const isWaiting = row.isWaiting || access === 'reading'
  return (
    <li>
      <label title={isLocked ? 'You may only view this album' : undefined}>
        <input
          type="checkbox"
          checked={row.isTicked}
          disabled={isLocked}
          // Not disabled while it waits, since it would lose the focus.
          aria-disabled={isWaiting}
          onChange={() => {
            if (!isWaiting) onToggle()
          }}
        />
        <span>{row.label}</span>
      </label>
    </li>
  )
}
