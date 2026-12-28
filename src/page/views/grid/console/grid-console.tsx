import type { CullState } from '../../../../culling'
import type { GridArrangement } from '../../../hooks/grid/grid-arrangement'
import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'
import type { MoveAction } from '../../../hooks/move-actions/move-action'
import { MoveActionFactory } from '../../../hooks/move-actions/move-action-factory'
import type { CullSession } from '../../../session/cull-session'
import { CommitSection } from '../../sections/commit-section'
import { ControlSection } from '../../sections/control-section'
import { UndoSection } from '../../sections/undo-section'
import { OpenButtons } from './open-buttons'
import { PlanSelectedSection } from './plan-selected-section'
import { ViewSection } from './view-section'

interface GridConsoleProps {
  session: CullSession
  arrangement: GridArrangement
  onArrange: (arrangement: GridArrangement) => void
  /** Whether one press may delete every unpicked photo listed, looked at or not. */
  canDeleteUnpicked: boolean
  grid: AlbumGridState
}

/** Every control of the album grid, beside the photos. */
export function GridConsole(props: GridConsoleProps) {
  const { session, arrangement, onArrange, grid } = props
  const { album } = session.state
  return (
    <aside className="console">
      <ControlSection kind="Metadata">
        <p>
          {album.photos.length} photos, {album.pickedIds.size} picked
        </p>
        <p className="count">{describeGroups(session.state)}</p>
        <button className="link" onClick={grid.pane.toggle}>
          Shortcuts (?)
        </button>
      </ControlSection>
      <ControlSection kind="Actions">
        <OpenButtons grid={grid} />
      </ControlSection>
      <ViewSection {...{ session, arrangement, onArrange, grid }} />
      <PlanSelectedSection
        selected={grid.actions.selected}
        selectedCount={grid.selection.selectedIds.size}
      />
      <CommitSection actions={buildMoveActions(props)} />
      <div className="console-foot">
        <UndoSection session={session} />
        {session.message && <p role="alert">{session.message}</p>}
      </div>
    </aside>
  )
}

function describeGroups({ groups, currentIndex }: CullState): string {
  if (groups.length === 0) return 'No groups yet'
  if (currentIndex === null) return groups.length === 1 ? '1 group' : `${groups.length} groups`
  const photoCount = groups[currentIndex].photoIds.length
  return `Group ${currentIndex + 1} of ${groups.length} selected, ${photoCount} photos`
}

/** The culled go whatever the year, and the unpicked only from the year chosen. */
function buildMoveActions(props: GridConsoleProps): MoveAction[] {
  const { session, canDeleteUnpicked, grid } = props
  const { year } = props.arrangement
  const { album } = session.state
  const yearIds = album.getPhotosOf(year).map(({ id }) => id)
  const factory = new MoveActionFactory(session)
  const actions = [grid.actions.buildTrashCulled(), grid.actions.selected.buildArchive()]
  if (!canDeleteUnpicked) return actions
  const labelEnd = year === null ? '' : ` of ${year}`
  const trashFn = () => void session.trashUnpicked(yearIds)
  return [...actions, factory.buildTrashUnpicked(yearIds, trashFn, labelEnd)]
}
