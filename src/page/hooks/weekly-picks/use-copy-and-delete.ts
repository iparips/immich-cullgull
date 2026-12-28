import { useState } from 'react'
import type { CullSession } from '../../session/cull-session'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import { useCopy } from '../use-copy'
import { type MarkdownLine, PicksMarkdown } from './picks-markdown'

/** Copies the list, and only then deletes its screenshots. onDeleted is told once all have gone. */
export function useCopyAndDelete(
  session: CullSession,
  lines: readonly MarkdownLine[],
  onDeleted: () => void,
) {
  const { copy } = useCopy(PicksMarkdown.build(lines))
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const photoIds = findDeletable(session, lines)
  const copyThenDelete = async () => {
    const isCopied = await copy()
    setHasCopyFailed(!isCopied)
    if (isCopied && (await session.trashUnpicked(photoIds))) onDeleted()
  }
  const factory = new MoveActionFactory(session)
  return {
    action: factory.buildCopyAndDelete(photoIds, () => void copyThenDelete()),
    hasCopyFailed,
  }
}

/** Those still in the album, without the picked and those marked to archive. */
function findDeletable({ state }: CullSession, lines: readonly MarkdownLine[]): string[] {
  const listedIds = new Set(lines.flatMap(({ photoIds }) => photoIds))
  const { album } = state
  return album.photos.map(({ id }) => id).filter((id) => listedIds.has(id) && !album.isKept(id))
}
