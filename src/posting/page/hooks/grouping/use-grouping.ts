import { useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { GroupingAnswer, GroupName } from '../../../wire/models/grouping'
import type { GroupView } from '../../../wire/models/posts-view'
import type { Posts } from '../use-posts'
import { type GroupingReport, LatestChange } from './latest-change'

export interface Grouping {
  isChanging: boolean
  report: GroupingReport | null
  /** Null when there is nothing to undo, or a change runs. */
  undoFn: (() => void) | null
  /** Throws the server's refusal, for the dialog to show. */
  makeGroup: (name: GroupName, assetIds: readonly string[]) => Promise<void>
  /** Throws as makeGroup does. */
  addPhotos: (group: GroupView, assetIds: readonly string[]) => Promise<void>
  /** Shows a refusal in the notice. */
  takeOut: (group: GroupView, assetIds: readonly string[]) => void
  /** For a refusal where no dialog is open, as from the menu. */
  showRefusal: (error: Error) => void
  closeNotice: () => void
}

/** Runs every change of a group, and keeps the latest for the notice and "Undo". */
export function useGrouping(api: PostsApi, posts: Posts): Grouping {
  const { undoable, run, runOrReport, ...rest } = useLatestChange(posts)
  const undo = ({ postId, changedIds, groupName }: NonNullable<typeof undoable>) =>
    runOrReport(api.undoGrouping(postId, changedIds), (answer) =>
      LatestChange.buildUndone(answer, groupName),
    )
  return {
    ...rest,
    undoFn: undoable && !rest.isChanging ? () => undo(undoable) : null,
    makeGroup: (name, ids) =>
      run(api.makeGroup(name, ids), (answer) => LatestChange.buildMade(answer, name)),
    addPhotos: (group, ids) =>
      run(api.addPhotos(group.postId, ids), (answer) => LatestChange.buildAdded(answer, group)),
    takeOut: (group, ids) =>
      runOrReport(api.takeOut(group.postId, ids), (answer) =>
        LatestChange.buildTakenOut(answer, group),
      ),
  }
}

type ChangeArgs = [
  answer: Promise<GroupingAnswer>,
  buildFn: (answer: GroupingAnswer) => LatestChange,
]

function useLatestChange(posts: Posts) {
  const [latest, setLatest] = useState(LatestChange.none)
  const { isChanging, waitFor } = useWaiting()
  const run = async (...[answer, buildFn]: ChangeArgs) => {
    const answered = await waitFor(answer)
    posts.showView(answered.view)
    setLatest(buildFn(answered))
  }
  const showRefusal = ({ message }: Error) => setLatest((last) => last.withRefusal(message))
  const runOrReport = (...change: ChangeArgs) => void run(...change).catch(showRefusal)
  const closeNotice = () => setLatest(LatestChange.none)
  const { report, undoable } = latest
  return { report, undoable, isChanging, run, runOrReport, showRefusal, closeNotice }
}

function useWaiting() {
  const [isChanging, setIsChanging] = useState(false)
  const waitFor = (answer: Promise<GroupingAnswer>) => {
    setIsChanging(true)
    return answer.finally(() => setIsChanging(false))
  }
  return { isChanging, waitFor }
}
