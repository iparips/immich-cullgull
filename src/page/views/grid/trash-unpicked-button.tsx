import { GroupRest } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'

interface TrashUnpickedButtonProps {
  session: CullSession
  year: number | null
}

/** Deletes across the year shown, or the whole album, at one press. So it has no shortcut. */
export function TrashUnpickedButton({ session, year }: TrashUnpickedButtonProps) {
  const { album } = session.state
  const photoIds = album.getPhotosOf(year).map(({ id }) => id)
  const rest = GroupRest.build(photoIds, album)
  const ownReason = rest.keeperIds.length === 0 ? 'Pick a photo to keep first' : null
  const blocker = MoveBlocker.findReason(session, {
    trashCount: rest.photoIds.length,
    archiveCount: 0,
    ownReason,
  })
  return (
    <>
      <button
        className="delete"
        title={blocker ?? undefined}
        disabled={blocker !== null}
        onClick={() => void session.trashUnpicked(photoIds)}
      >
        Delete the {rest.photoIds.length} unpicked{year !== null && ` of ${year}`}
      </button>
      {ownReason && <span className="blocker">{ownReason}</span>}
    </>
  )
}
