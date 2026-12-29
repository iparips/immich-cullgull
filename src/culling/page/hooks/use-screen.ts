import { AlbumNavigator } from '../address/album-navigator'
import { type AddressedView, ViewFinder } from '../address/view-finder'
import type { CullSession } from '../session/cull-session'
import { useLastView } from './address/use-last-view'
import { useMissingView } from './address/use-missing-view'
import type { AlbumNavigation } from './address/use-page-address'
import { useSentScreenshots } from './address/use-sent-screenshots'
import { useShownGroup } from './address/use-shown-group'
import type { Comparison } from './side-by-side/comparison'
import { GroupComparison } from './side-by-side/group-comparison'
import { SelectionComparison } from './side-by-side/selection-comparison'
import { type LastView, useGridPlace } from './use-grid-place'

interface AlbumScreenState extends ReturnType<typeof useGridPlace> {
  view: AddressedView
  /** The photo last open on its own, or null when another view showed since. */
  viewedId: string | null
  comparison: Comparison | null
  /** Two comparisons without a group share an address, so the step tells them apart. */
  comparisonKey: string
  navigator: AlbumNavigator
  /** Sends the photos to be read, and shows the weekly picks. */
  summarise: (photoIds: readonly string[]) => void
}

/** Which view of the album its address shows, and where each button leads from there. */
export function useScreen(session: CullSession, navigation: AlbumNavigation): AlbumScreenState {
  const { address, step } = navigation
  const { state } = session
  const { screenshots, send } = useSentScreenshots(address.kind, state.album)
  const view = ViewFinder.find(address, state, screenshots)
  const navigator = new AlbumNavigator(navigation)
  const lastView = dropGoneViewed(useLastView(view, step), session)
  useShownGroup(session, view)
  useMissingView(view, navigation, state)

  return {
    ...{ view, navigator, viewedId: lastView.viewedId },
    comparison: buildComparison(session, view, navigator),
    comparisonKey: view.kind === 'group' ? view.group.id : `selection-${step}`,
    summarise: (photoIds: readonly string[]) => {
      send(photoIds)
      navigator.showWeeklyPicks()
    },
    ...useGridPlace(lastView, session.replacedPhotos),
  }
}

/** The grid cannot start at a photo that has gone, so it starts where it was left. */
function dropGoneViewed(lastView: LastView, { state, replacedPhotos }: CullSession): LastView {
  const viewedId = lastView.viewedId && replacedPhotos.find(lastView.viewedId)
  const isInAlbum = state.album.photos.some(({ id }) => id === viewedId)
  return { ...lastView, viewedId: isInAlbum ? viewedId : null }
}

function buildComparison(
  session: CullSession,
  view: AddressedView,
  navigator: AlbumNavigator,
): Comparison | null {
  if (view.kind === 'group') {
    return new GroupComparison(session, view.group, (groupId) => navigator.showGroup(groupId))
  }
  if (view.kind !== 'compare') return null
  return new SelectionComparison(
    session,
    view.photoIds,
    (photoIds) => navigator.changeCompared(photoIds),
    () => navigator.closeView(),
  )
}
