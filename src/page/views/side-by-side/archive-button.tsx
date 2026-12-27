/** Its clicks are handled as MarkButtons' are. */
export function ArchiveButton({ isToArchive }: { isToArchive: boolean }) {
  return (
    <button data-action="archive" aria-pressed={isToArchive} title="Shift+A">
      {isToArchive ? 'To archive' : 'Archive'}
    </button>
  )
}
