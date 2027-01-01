import type { PageApi } from '../../../page-api'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import { useAlbumMenu } from '../../hooks/grid/album-menu/use-album-menu'
import type { GridArrangement } from '../../hooks/grid/grid-arrangement'
import { useThumbnailSize } from '../../hooks/grid/thumbnails/use-thumbnail-size'
import { type AlbumGridPorts, useAlbumGrid } from '../../hooks/grid/use-album-grid'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { AlbumMenu } from './album-menu/album-menu'
import { GridConsole } from './console/grid-console'
import { PhotoCells } from './photo-cells'

interface AlbumGridProps extends AlbumGridPorts {
  onArrange: (arrangement: GridArrangement) => void
  /** Whether one press may delete every unpicked photo listed, looked at or not. */
  canDeleteUnpicked: boolean
  /** Why the grid shows instead of another view. */
  notice: string | null
  api: PageApi
  /** Its ID is TIMELINE_ID for the timeline. */
  openAlbum: NamedAlbum
}

export function AlbumGrid(props: AlbumGridProps) {
  const { session, arrangement, onArrange, canDeleteUnpicked, notice, api, openAlbum } = props
  const grid = useAlbumGrid(props)
  const thumbnails = useThumbnailSize()
  const { target, handleContextMenu, close } = useAlbumMenu(grid.selection.selectedIds)
  return (
    <div className="grid-layout">
      <PhotoCells
        // Made afresh in a new order or year, so that it scrolls to the focused photo.
        key={`${session.state.album.order} ${arrangement.filter.year}`}
        listRef={grid.list.listRef}
        session={session}
        listing={grid.listing}
        selectedIds={grid.selection.selectedIds}
        focusedId={grid.list.focusedId}
        returnPlace={grid.returnPlace}
        thumbnailSize={thumbnails.size}
        onClick={grid.handleClick}
        onDoubleClick={grid.handleDoubleClick}
        onContextMenu={handleContextMenu}
      />
      <GridConsole
        {...{ session, arrangement, onArrange, canDeleteUnpicked, notice, grid, thumbnails }}
      />
      <ShortcutsPane {...grid.pane} />
      {target && <AlbumMenu {...{ api, session, openAlbum, target }} onClose={close} />}
    </div>
  )
}
