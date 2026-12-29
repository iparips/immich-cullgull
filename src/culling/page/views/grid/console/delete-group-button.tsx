import type { SelectionActions } from '../../../hooks/grid/selection-actions'

/** Deletes the groups that the selected photos are in. */
export function DeleteGroupButton({ selected }: { selected: SelectionActions }) {
  const count = selected.countGroups()
  return (
    <button onClick={() => selected.deleteGroups()} disabled={count === 0}>
      {count > 1 ? `Delete ${count} groups, keep photos` : 'Delete group, keep photos'}
    </button>
  )
}
