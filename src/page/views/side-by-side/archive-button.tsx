/** Its clicks are handled as MarkButtons' are. */
export function ArchiveButton({ isArchived }: { isArchived: boolean }) {
  return (
    <button data-action="archive" aria-pressed={isArchived} title="Shift+A">
      {isArchived ? 'Archived' : 'Archive'}
    </button>
  )
}
