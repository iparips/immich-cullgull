import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'

/** Has no shortcut, since it deletes across the whole album without a review. */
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
      onClick={() => void session.trashSelection(unpickedIds)}
    >
      Delete the {unpickedIds.length} unpicked
    </button>
  )
}
