import type { ReactNode } from 'react'
import { ShortcutsPane } from '../../../../shared/keyboard'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Grouping } from '../../hooks/grouping/use-grouping'
import { useGroupPhotos } from '../../hooks/use-group-photos'
import { useGroupShortcuts } from '../../hooks/use-group-shortcuts'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import { CaptionBox } from './caption-box'
import { GroupPhotos } from './group-photos'
import { RefreshButton } from './refresh-button'

interface GroupEditorProps {
  api: PostsApi
  posts: Posts
  group: GroupView
  limits: ServerLimits
  grouping: Grouping
}

/** A group that is in the album: its photos, its text and what stops it. */
export function GroupEditor({ api, posts, group, limits, grouping }: GroupEditorProps): ReactNode {
  const { reordering, selection } = useGroupPhotos(posts, group)
  const { selectedIds } = selection
  const canTakeOut = selectedIds.size > 0 && !grouping.isChanging && !posts.isReading
  const takeOutFn = canTakeOut ? () => grouping.takeOut(group, [...selectedIds]) : null
  const clear = () => selection.clear()
  const pane = useGroupShortcuts({ takeOutFn, undoFn: grouping.undoFn, clear })
  const selected = selectedIds.size > 0 && `, ${Quantity.writeNumber(selectedIds.size)} selected`
  const problems = new PostChecker(limits).findProblems(group)
  return (
    <>
      <div className="group-heading">
        <div>
          <h2>{GroupContents.getTitle(group)}</h2>
          <p className="quiet">
            {GroupContents.describe(group)}
            {selected}
          </p>
        </div>
        <div className="buttons">
          <button disabled={takeOutFn === null} onClick={takeOutFn ?? undefined}>
            Take out of the group <kbd>U</kbd>
          </button>
          <RefreshButton posts={posts} isDisabled={grouping.isChanging} />
        </div>
      </div>
      {problems.length > 0 && (
        <ul className="notice" aria-label="Problems">
          {problems.map((problem, index) => (
            <li key={`${index} ${problem}`}>{problem}</li>
          ))}
        </ul>
      )}
      <GroupPhotos {...{ api, posts, group, limits, reordering, selection }} />
      <CaptionBox api={api} posts={posts} group={group} limits={limits} />
      <ShortcutsPane {...pane} />
    </>
  )
}
