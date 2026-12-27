import { useMemo } from 'react'
import type { CullState } from '../../../culling'
import { type AlbumGridPorts, useAlbumGrid } from '../../hooks/grid/use-album-grid'
import { AlbumCell } from './album-cell'
import { GridToolbar } from './grid-toolbar'

const NO_NAMES: string[] = []

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

interface AlbumGridProps extends AlbumGridPorts {
  onYearChange: (year: number | null) => void
  /** Whether one press may delete every unpicked photo listed, looked at or not. */
  canDeleteUnpicked: boolean
}

export function AlbumGrid(props: AlbumGridProps) {
  const { state, otherAlbumNames } = props.session
  const grid = useAlbumGrid(props)
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  return (
    <>
      <GridToolbar
        session={props.session}
        year={props.year}
        onYearChange={props.onYearChange}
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
      <ul
        className="grid"
        ref={grid.list.listRef}
        onClick={grid.handleClick}
        onDoubleClick={grid.handleDoubleClick}
      >
        {grid.listed.map((photo) => {
          const groupIndex = groupIndexes.get(photo.id) ?? null
          return (
            <AlbumCell
              key={photo.id}
              photo={photo}
              otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
              groupNumber={groupIndex === null ? null : groupIndex + 1}
              isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
              isPicked={state.album.pickedIds.has(photo.id)}
              isCulled={state.album.culledIds.has(photo.id)}
              isArchived={state.album.archivedIds.has(photo.id)}
              isSelected={grid.selection.selectedIds.has(photo.id)}
              isFocused={photo.id === grid.list.focusedId}
            />
          )
        })}
      </ul>
    </>
  )
}
