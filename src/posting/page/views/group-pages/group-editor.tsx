import type { ReactNode } from 'react'
import { ShortcutsPane } from '../../../../shared/keyboard'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView, PostsView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Grouping } from '../../hooks/grouping/use-grouping'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import { type PageAccount, usePublishing } from '../../hooks/sending/use-publishing'
import { useOpenedGroup } from '../../hooks/suggesting/use-opened-group'
import { useGroupPhotos } from '../../hooks/use-group-photos'
import { useGroupShortcuts } from '../../hooks/use-group-shortcuts'
import type { Posts } from '../../hooks/use-posts'
import { QueuePlaces } from '../../queue-places'
import { ReviewPlace } from '../../review-place'
import type { ZonedTimes } from '../../zoned-times'
import { PublishDialog } from '../sending/publish-dialog'
import { PublishRow } from '../sending/publish-row'
import { CaptionBox } from './caption-box'
import { GroupHeading } from './group-heading'
import { GroupPhotos } from './group-photos'
import { RefreshButton } from './refresh-button'

export interface GroupEditorProps {
  api: PostsApi
  posts: Posts
  view: PostsView
  group: GroupView
  limits: ServerLimits
  /** Null until it is read. */
  account: PageAccount | null
  grouping: Grouping
  queue: QueueActions
  times: ZonedTimes
}

/** A group that is in the album: its photos, its text, what stops it and how far it has come. */
export function GroupEditor(props: GroupEditorProps): ReactNode {
  const { api, posts, view, group, limits, account, grouping, queue, times } = props
  useOpenedGroup(posts, group)
  const { reordering, selection } = useGroupPhotos(posts, group)
  const publishing = usePublishing(posts, group, limits)
  const { selectedIds } = selection
  const canTakeOut = selectedIds.size > 0 && !grouping.isChanging && !posts.isReading
  const takeOutFn = canTakeOut ? () => grouping.takeOut(group, [...selectedIds]) : null
  const clear = () => selection.clear()
  const pane = useGroupShortcuts({ takeOutFn, undoFn: grouping.undoFn, clear })
  const places = new QueuePlaces(view)
  const reviewPlace = ReviewPlace.describe(places.listOpen(), group.postId)
  const isLocked = GroupContents.isLocked(group)
  const problems = isLocked ? [] : new PostChecker(limits).findProblems(group)
  const refreshButton = <RefreshButton posts={posts} isDisabled={grouping.isChanging || isLocked} />
  return (
    <>
      <GroupHeading
        {...{ group, reviewPlace, takeOutFn, refreshButton }}
        selectedCount={selectedIds.size}
      />
      {problems.length > 0 && (
        <ul className="notice" aria-label="Problems">
          {problems.map((problem, index) => (
            <li key={`${index} ${problem}`}>{problem}</li>
          ))}
        </ul>
      )}
      <GroupPhotos {...{ api, posts, group, limits, reordering, selection, isLocked, times }} />
      <CaptionBox
        {...{ posts, group, limits, isLocked }}
        mistral={view.mistral}
        isQueued={places.isQueued(group.postId)}
        isReordering={reordering.isReordering}
      />
      <PublishRow
        {...{ group, view, account, publishing, queue, times }}
        hasProblem={problems.length > 0}
        isReordering={reordering.isReordering}
      />
      {publishing.isConfirming && account && (
        <PublishDialog {...{ group, account, limits, publishing }} />
      )}
      <ShortcutsPane {...pane} />
    </>
  )
}
