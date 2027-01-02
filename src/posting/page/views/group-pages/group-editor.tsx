import type { ReactNode } from 'react'
import { ShortcutsPane } from '../../../../shared/keyboard'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Grouping } from '../../hooks/grouping/use-grouping'
import { type PageAccount, usePublishing } from '../../hooks/sending/use-publishing'
import { useGroupPhotos } from '../../hooks/use-group-photos'
import { useGroupShortcuts } from '../../hooks/use-group-shortcuts'
import type { Posts } from '../../hooks/use-posts'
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
  group: GroupView
  limits: ServerLimits
  /** Null until it is read. */
  account: PageAccount | null
  grouping: Grouping
  times: ZonedTimes
}

/** A group that is in the album: its photos, its text, what stops it and how far it has come. */
export function GroupEditor(props: GroupEditorProps): ReactNode {
  const { api, posts, group, limits, account, grouping, times } = props
  const { reordering, selection } = useGroupPhotos(posts, group)
  const publishing = usePublishing(posts, group, limits)
  const { selectedIds } = selection
  const canTakeOut = selectedIds.size > 0 && !grouping.isChanging && !posts.isReading
  const takeOutFn = canTakeOut ? () => grouping.takeOut(group, [...selectedIds]) : null
  const clear = () => selection.clear()
  const pane = useGroupShortcuts({ takeOutFn, undoFn: grouping.undoFn, clear })
  const isLocked = GroupContents.isLocked(group)
  const problems = isLocked ? [] : new PostChecker(limits).findProblems(group)
  const refreshButton = <RefreshButton posts={posts} isDisabled={grouping.isChanging || isLocked} />
  return (
    <>
      <GroupHeading {...{ group, takeOutFn, refreshButton }} selectedCount={selectedIds.size} />
      {problems.length > 0 && (
        <ul className="notice" aria-label="Problems">
          {problems.map((problem, index) => (
            <li key={`${index} ${problem}`}>{problem}</li>
          ))}
        </ul>
      )}
      <GroupPhotos {...{ api, posts, group, limits, reordering, selection, isLocked, times }} />
      <CaptionBox {...{ api, posts, group, limits, isLocked }} />
      <PublishRow
        {...{ group, account, publishing, times }}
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
