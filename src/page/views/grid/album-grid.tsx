import { type AlbumGridPorts, useAlbumGrid } from '../../hooks/grid/use-album-grid'
import { ShortcutsPane } from '../shortcuts-pane'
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
        selectedIds={grid.selection.selectedIds}
        gapText={grid.gapText}
        onGapChange={grid.setGapText}
        onCompareGroup={() => grid.actions.compareGroup()}
        onView={() => grid.actions.view(grid.list.focusedId)}
        isUnpickedOnly={props.isUnpickedOnly}
        onToggleUnpicked={props.onToggleUnpicked}
        onGroupByTime={() => grid.actions.groupByTime()}
        onGroupSelected={() => grid.actions.groupSelected()}
        onToggleShortcuts={grid.pane.toggle}
      />
      <ShortcutsPane {...grid.pane} />
      <PhotoCells
        // Made afresh in a new order or year, so that it scrolls to the focused photo.
        key={`${props.session.state.album.order} ${props.year}`}
        listRef={grid.list.listRef}
        session={props.session}
        listed={grid.listed}
        photoIds={grid.photoIds}
        selectedIds={grid.selection.selectedIds}
        focusedId={grid.list.focusedId}
        returnPlace={grid.returnPlace}
        onClick={grid.handleClick}
        onDoubleClick={grid.handleDoubleClick}
      />
    </>
  )
}
