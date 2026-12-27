import { GroupRest } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'

interface TrashUnpickedButtonProps {
  session: CullSession
  year: number | null
}

/** Deletes across the year shown, or the whole album, at one press. So it has no shortcut. */
export function TrashUnpickedButton({ session, year }: TrashUnpickedButtonProps) {
  const { album } = session.state
  const photoIds = album.getPhotosOf(year).map(({ id }) => id)
  const rest = GroupRest.build(photoIds, album)
  const blocker = DeleteBlocker.findReason(session, {
    photoCount: rest.photoIds.length,
    keeperCount: rest.keeperIds.length,
  })
  return (
    <>
      <button
        className="delete"
        title={blocker ?? undefined}
        disabled={blocker !== null}
        onClick={() => void session.trashRestOf(photoIds)}
      >
        Delete the {rest.photoIds.length} unpicked{year !== null && ` of ${year}`}
      </button>
      {rest.keeperIds.length === 0 && <span className="blocker">Pick a photo to keep first</span>}
    </>
  )
}
