import type { ReactNode } from 'react'
import type { Reordering } from '../../hooks/reordering/use-reordering'

interface ReorderButtonProps {
  reordering: Reordering
  isDisabled: boolean
}

/** Starts the reordering, then saves it. */
export function ReorderButton({ reordering, isDisabled }: ReorderButtonProps): ReactNode {
  const { isReordering, isSaving, start, save } = reordering
  return (
    <div className="reorder">
      <button
        className={isReordering ? 'main' : undefined}
        disabled={isDisabled || isSaving}
        onClick={isReordering ? save : start}
      >
        {isReordering ? 'Save order' : 'Reorder'}
      </button>
      {isReordering && <span className="quiet">Drag the photos by their handles.</span>}
    </div>
  )
}
