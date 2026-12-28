import type { GridOpener } from '../../../hooks/grid/grid-opener'
import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'
import type { CullSession } from '../../../session/cull-session'

interface SummariseButtonProps {
  session: CullSession
  grid: AlbumGridState
}

/** Opens the weekly picks screen, which sends the selected photos to Mistral at once. */
export function SummariseButton({ session, grid }: SummariseButtonProps) {
  const opener: GridOpener = grid.opener
  const { hasMistralKey, isMoving } = session
  const count = grid.selection.selectedIds.size
  const hasSelected = count > 0
  const label = hasSelected
    ? `Summarise the ${count} selected with Mistral`
    : 'Summarise with Mistral'
  return (
    <>
      <button
        title={isMoving ? 'Moving photos' : undefined}
        disabled={!opener.canSummarise}
        onClick={() => opener.summarise()}
      >
        {label} (Shift+S)
      </button>
      {hasSelected && !hasMistralKey && (
        <span className="blocker">MISTRAL_API_KEY is missing from .env</span>
      )}
    </>
  )
}
