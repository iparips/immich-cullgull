import { type AlbumGridPorts, useAlbumGrid } from '../../hooks/grid/use-album-grid'
import { GridToolbar } from './grid-toolbar'
import { PhotoCells } from './photo-cells'

interface AlbumGridProps extends AlbumGridPorts {
  onYearChange: (year: number | null) => void
  /** Whether one press may delete every unpicked photo listed, looked at or not. */
  canDeleteUnpicked: boolean
}

export function AlbumGrid(props: AlbumGridProps) {
  const grid = useAlbumGrid(props)
  return (
    <>
      <GridToolbar
        session={props.session}
        year={props.year}
        onYearChange={props.onYearChange}
        onSort={grid.sortPhotos}
        canDeleteUnpicked={props.canDeleteUnpicked}
        selectedCount={grid.selection.selectedIds.size}
        gapText={grid.gapText}
        onGapChange={grid.setGapText}
        onCompareGroup={() => grid.actions.compareGroup()}
        onView={() => grid.actions.view(grid.list.focusedId)}
        isUnpickedOnly={props.isUnpickedOnly}
        onToggleUnpicked={props.onToggleUnpicked}
        onGroupByTime={() => grid.actions.groupByTime()}
        onGroupSelected={() => grid.actions.groupSelected()}
      />
      <PhotoCells
        // Drawn afresh in a new order: moving thousands of cells one by one freezes the browser.
        key={`${props.session.state.album.order} ${props.year}`}
        ref={grid.list.listRef}
        session={props.session}
        listed={grid.listed}
        selectedIds={grid.selection.selectedIds}
        focusedId={grid.list.focusedId}
        onClick={grid.handleClick}
        onDoubleClick={grid.handleDoubleClick}
      />
    </>
  )
}
