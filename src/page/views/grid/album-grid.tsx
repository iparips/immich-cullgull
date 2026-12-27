import { type AlbumGridPorts, useAlbumGrid } from '../../hooks/grid/use-album-grid'
import { ShortcutsPane } from '../shortcuts-pane'
import { GridConsole } from './console/grid-console'
import { PhotoCells } from './photo-cells'

interface AlbumGridProps extends AlbumGridPorts {
  /** Whether one press may delete every unpicked photo listed, looked at or not. */
  canDeleteUnpicked: boolean
}

export function AlbumGrid(props: AlbumGridProps) {
  const { session, arrangement, onArrange, canDeleteUnpicked } = props
  const grid = useAlbumGrid(props)
  return (
    <div className="grid-layout">
      <PhotoCells
        // Made afresh in a new order or year, so that it scrolls to the focused photo.
        key={`${session.state.album.order} ${arrangement.year}`}
        listRef={grid.list.listRef}
        session={session}
        listed={grid.listed}
        photoIds={grid.photoIds}
        selectedIds={grid.selection.selectedIds}
        focusedId={grid.list.focusedId}
        returnPlace={grid.returnPlace}
        onClick={grid.handleClick}
        onDoubleClick={grid.handleDoubleClick}
      />
      <GridConsole {...{ session, arrangement, onArrange, canDeleteUnpicked, grid }} />
      <ShortcutsPane {...grid.pane} />
    </div>
  )
}
