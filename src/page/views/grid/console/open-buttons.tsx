import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'

/** Each opens another view. The one that Enter would press says so. */
export function OpenButtons({ grid }: { grid: AlbumGridState }) {
  const { opener, pane } = grid
  const selectedCount = grid.selection.selectedIds.size
  return (
    <div className="open-buttons">
      <button onClick={() => opener.viewPhotos()} disabled={grid.list.focusedId === null}>
        {selectedCount > 1 ? `Compare the ${selectedCount} selected` : 'Open'}
        {!opener.isEnterForGroup && ' (Enter)'}
      </button>
      <button onClick={() => opener.compareGroup()} disabled={opener.groupIndex === null}>
        Compare group{opener.groupIndex !== null && ` ${opener.groupIndex + 1}`}
        {opener.isEnterForGroup && ' (Enter)'}
      </button>
      <button onClick={pane.toggle}>Shortcuts (?)</button>
    </div>
  )
}
