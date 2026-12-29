import type { PageApi } from '../../../page-api'
import type { Photo } from '../../../../shared/wire/models/photo'
import { Shortcut } from '../../hooks/shortcuts/shortcut'
import { UndoShortcut } from '../../hooks/shortcuts/undo-shortcut'
import { useShortcuts } from '../../hooks/shortcuts/use-shortcuts'
import { useLargeScreenshot } from '../../hooks/weekly-picks/use-large-screenshot'
import { usePicksDraft } from '../../hooks/weekly-picks/use-picks-draft'
import { useWeeklyPicks } from '../../hooks/weekly-picks/use-weekly-picks'
import type { CullSession } from '../../session/cull-session'
import { ShortcutsPane } from '../shortcuts-pane'
import { CopyAndDeleteSection } from './copy-and-delete-section'
import { PicksList } from './picks-list'
import { SentScreenshots } from './sent-screenshots'
import { WeeklyPicksToolbar } from './weekly-picks-toolbar'

interface WeeklyPicksViewProps {
  api: PageApi
  session: CullSession
  screenshots: readonly Photo[]
  onClose: () => void
}

/** Has the screenshots read as it opens, then lists what they show beside them. */
export function WeeklyPicksView({ api, session, onClose, ...props }: WeeklyPicksViewProps) {
  const { weeklyPicks, failure, tryAgain } = useWeeklyPicks(api, props.screenshots)
  const { draft, changeDraft, screenshots } = usePicksDraft(props.screenshots, weeklyPicks)
  const { largeId, setLargeId } = useLargeScreenshot(screenshots)
  const isReading = weeklyPicks === null && failure === null
  const backLabel = largeId === null ? 'Back to the grid (Esc)' : 'Back to the grid'
  const pane = useShortcuts([
    new Shortcut('Back to all the screenshots, or else to the grid', {
      Escape: () => (largeId === null ? onClose() : setLargeId(null)),
    }),
    UndoShortcut.build(session),
  ])
  return (
    <section className="weekly-picks">
      <WeeklyPicksToolbar
        {...{ session, onClose, pane }}
        closeLabel={isReading ? 'Cancel' : backLabel}
      >
        {draft && draft.photoIds.length > 0 && (
          <CopyAndDeleteSection {...{ session, draft }} onDeleted={onClose} />
        )}
      </WeeklyPicksToolbar>
      <ShortcutsPane {...pane} />
      <div className="weekly-picks-columns">
        <div>
          {isReading && (
            <p className="waiting" role="status">
              Mistral is reading {describeCount(screenshots.length)}
            </p>
          )}
          {failure !== null && (
            <>
              <p role="alert">{failure}</p>
              <button onClick={tryAgain}>Try again</button>
            </>
          )}
          {draft && <PicksList {...{ session, draft, largeId }} onChange={changeDraft} />}
        </div>
        <SentScreenshots
          {...{ session, screenshots, draft, largeId }}
          onChange={changeDraft}
          onEnlarge={setLargeId}
        />
      </div>
    </section>
  )
}

function describeCount(count: number): string {
  return count === 1 ? '1 screenshot' : `${count} screenshots`
}
