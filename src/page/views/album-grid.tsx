import { useMemo } from 'react'
import type { CullState } from '../../culling'
import { useAlbumGrid } from '../hooks/use-album-grid'
import type { CullSession } from '../session/cull-session'
import { AlbumCell } from './album-cell'
import { GridToolbar } from './grid-toolbar'

const NO_NAMES: string[] = []

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

export function AlbumGrid({ session }: { session: CullSession }) {
  const { state, otherAlbumNames } = session
  const grid = useAlbumGrid(session)
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  return (
    <>
      <GridToolbar
        state={state}
        selectedCount={grid.selection.selectedIds.size}
        gapText={grid.gapText}
        onGapChange={grid.setGapText}
        onGroupByTime={() => grid.actions.groupByTime()}
        onGroupSelected={() => grid.actions.groupSelected()}
      />
      <ul className="grid" ref={grid.listRef} onClick={grid.handleClick}>
        {state.album.photos.map((photo) => {
          const groupIndex = groupIndexes.get(photo.id) ?? null
          return (
            <AlbumCell
              key={photo.id}
              photo={photo}
              otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
              groupNumber={groupIndex === null ? null : groupIndex + 1}
              isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
              isPicked={state.album.pickedIds.has(photo.id)}
              isSelected={grid.selection.selectedIds.has(photo.id)}
              isFocused={photo.id === grid.focus.focusedId}
            />
          )
        })}
      </ul>
    </>
  )
}
