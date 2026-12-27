import { useMemo } from 'react'
import type { CullState } from '../../../culling'
import { useAlbumGrid } from '../../hooks/grid/use-album-grid'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'
import { GridToolbar } from './grid-toolbar'

const NO_NAMES: string[] = []

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

interface AlbumGridProps {
  session: CullSession
  viewedId: string | null
  onCompare: () => void
  onReview: () => void
  onView: (photoId: string) => void
}

export function AlbumGrid({ session, viewedId, ...screens }: AlbumGridProps) {
  const { state, otherAlbumNames } = session
  const grid = useAlbumGrid(session, screens, viewedId)
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  return (
    <>
      <GridToolbar
        session={session}
        selectedCount={grid.selection.selectedIds.size}
        gapText={grid.gapText}
        onGapChange={grid.setGapText}
        onCompare={() => grid.actions.compare()}
        onReview={screens.onReview}
        onGroupByTime={() => grid.actions.groupByTime()}
        onGroupSelected={() => grid.actions.groupSelected()}
      />
      <ul className="grid" ref={grid.list.listRef} onClick={grid.handleClick}>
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
              isCulled={state.album.culledIds.has(photo.id)}
              isSelected={grid.selection.selectedIds.has(photo.id)}
              isFocused={photo.id === grid.list.focusedId}
            />
          )
        })}
      </ul>
    </>
  )
}
