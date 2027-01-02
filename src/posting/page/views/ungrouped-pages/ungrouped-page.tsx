import type { ReactNode } from 'react'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { useThumbnailSize } from '../../../../shared/photo-grid'
import type { TagPattern } from '../../../rules'
import type { PostsView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Grouping } from '../../hooks/grouping/use-grouping'
import { useShownPhotos } from '../../hooks/ungrouped/use-shown-photos'
import { useUngroupedGrid } from '../../hooks/ungrouped/use-ungrouped-grid'
import type { Posts } from '../../hooks/use-posts'
import { QueuePlaces } from '../../queue-places'
import type { ZonedTimes } from '../../zoned-times'
import { GroupDialog } from './group-dialog'
import { GroupingMenu } from './grouping-menu'
import { LoosePhotos } from './loose-photos'
import { NoLoosePhotos } from './no-loose-photos'
import { UngroupedToolbar } from './ungrouped-toolbar'

interface UngroupedPageProps {
  posts: Posts
  view: PostsView
  grouping: Grouping
  pattern: TagPattern
  times: ZonedTimes
}

/** The photos of the album that are in no group. */
export function UngroupedPage(props: UngroupedPageProps): ReactNode {
  const { posts, view, grouping, pattern, times } = props
  const { groups, history } = view
  const shown = useShownPhotos(view)
  const { photos } = shown
  const isBusy = posts.isReading || grouping.isChanging
  const ungrouped = useUngroupedGrid(photos, { isBusy, undoFn: grouping.undoFn })
  const thumbnails = useThumbnailSize()
  const { menu, namedPhotos, nameGroup } = ungrouped
  if (view.album === null) {
    return (
      <p>
        Choose the album to post from under <a href="#/groups">Groups</a>.
      </p>
    )
  }
  return (
    <div className="ungrouped">
      <UngroupedToolbar
        {...{ posts, thumbnails, shown }}
        selectedCount={ungrouped.grid.selection.selectedIds.size}
        isChanging={grouping.isChanging}
        onGroup={ungrouped.groupFn}
      />
      {photos.length === 0 && (
        <NoLoosePhotos groupCount={new QueuePlaces(view).listOpen().length} />
      )}
      <LoosePhotos {...{ shown, ungrouped, times }} thumbnailSize={thumbnails.size} />
      {menu.target && (
        <GroupingMenu
          target={menu.target}
          groups={groups.filter((group) => !GroupContents.isLocked(group))}
          isChanging={isBusy}
          onNewGroup={nameGroup}
          onAdd={(group, photoIds) =>
            void grouping.addPhotos(group, photoIds).catch(grouping.showRefusal)
          }
          onLookCloser={ungrouped.openLarge}
          onClose={menu.close}
        />
      )}
      {namedPhotos && (
        <GroupDialog
          {...{ groups, history, pattern, grouping }}
          photos={namedPhotos}
          onClose={() => nameGroup(null)}
        />
      )}
      <ShortcutsPane {...ungrouped.pane} />
    </div>
  )
}
