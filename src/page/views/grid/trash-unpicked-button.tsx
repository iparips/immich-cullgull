import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'

/** Has no shortcut, since it deletes across the whole album at one press. */
export function TrashUnpickedButton({ session }: { session: CullSession }) {
  const { album } = session.state
  const unpickedIds = album.getUnpickedIds()
  const blocker = DeleteBlocker.findReason(session, {
    photoCount: unpickedIds.length,
    keeperCount: album.pickedIds.size,
  })
  return (
    <button
      className="delete"
      title={blocker ?? undefined}
      disabled={blocker !== null}
      onClick={() => void session.trashRestOf(album.photos.map(({ id }) => id))}
    >
      Delete the {unpickedIds.length} unpicked
    </button>
  )
}
