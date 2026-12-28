import { useState } from 'react'
import type { CullSession } from '../../session/cull-session'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import { useCopy } from '../use-copy'
import type { PicksDraft } from './picks-draft'

/**
 * Copies the list, when there is one, and only then deletes the screenshots. onDeleted is told once
 * all have gone.
 */
export function useCopyAndDelete(session: CullSession, draft: PicksDraft, onDeleted: () => void) {
  const { copy } = useCopy(draft.text)
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const photoIds = findDeletable(session, draft)
  const hasText = draft.text !== ''
  const copyThenDelete = async () => {
    // An empty text would wipe what the clipboard holds.
    const isCopied = !hasText || (await copy())
    setHasCopyFailed(!isCopied)
    if (isCopied && (await session.trashUnpicked(photoIds))) onDeleted()
  }
  const factory = new MoveActionFactory(session)
  return {
    action: factory.buildCopyAndDelete(photoIds, hasText, () => void copyThenDelete()),
    hasCopyFailed,
  }
}

/** Those still in the album, without the picked and those marked to archive. */
function findDeletable({ state }: CullSession, draft: PicksDraft): string[] {
  const sentIds = new Set(draft.photoIds)
  const { album } = state
  return album.photos.map(({ id }) => id).filter((id) => sentIds.has(id) && !album.isKept(id))
}
