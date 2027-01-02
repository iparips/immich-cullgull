import { useRef, useState } from 'react'
import { type Drag, useDrag } from '../reordering/use-drag'

type PostIds = readonly number[]

export interface QueueOrder extends Drag {
  /** In the order to show: the user's while a group is dragged, and until that order is saved. */
  postIds: PostIds
  move: (postId: number, index: number) => void
}

/**
 * Saves the order when a drag ends, and after each step from the keyboard. saveFn is done once the
 * new order is shown, or was refused.
 */
export function useQueueOrder(
  postIds: PostIds,
  saveFn: (postIds: PostIds) => Promise<void>,
): QueueOrder {
  const { settled, save } = useSaving(postIds, saveFn)
  const { shown, readLatest, keep } = useDraggedOrder(postIds, settled)
  const dragOver = (draggedId: string, overId: string) =>
    keep(moveTo(readLatest(), Number(draggedId), readLatest().indexOf(Number(overId))))
  const drop = () => {
    save(readLatest())
    keep(null)
  }
  const drag = useDrag(dragOver, { attribute: 'data-post-id', onDrop: drop })
  const move = (postId: number, index: number) => save(moveTo(shown, postId, index))
  return { ...drag, postIds: shown, move }
}

/** A fast drag can end before its last move is drawn, so readLatest gives that move too. */
function useDraggedOrder(postIds: PostIds, settled: PostIds) {
  const [dragged, setDragged] = useState<PostIds | null>(null)
  const latestRef = useRef<PostIds | null>(null)
  const keep = (order: PostIds | null) => {
    latestRef.current = order
    setDragged(order)
  }
  const shown = arrange(postIds, dragged ?? settled)
  const readLatest = () => arrange(postIds, latestRef.current ?? settled)
  return { shown, readLatest, keep }
}

/** settled is the order sent last, or else the server's. */
function useSaving(postIds: PostIds, saveFn: (postIds: PostIds) => Promise<void>) {
  const [sent, setSent] = useState<PostIds | null>(null)
  const settled = arrange(postIds, sent)
  const save = (order: PostIds) => {
    if (order.join() === settled.join()) return
    setSent(order)
    void saveFn(order).then(() => setSent((latest) => (latest === order ? null : latest)))
  }
  return { settled, save }
}

/** A group that left since is left out, and one that joined since goes last. */
function arrange(postIds: PostIds, order: PostIds | null): PostIds {
  if (order === null) return postIds
  const known = order.filter((postId) => postIds.includes(postId))
  return [...known, ...postIds.filter((postId) => !order.includes(postId))]
}

/** The others close up around it. An index past either end means that end. */
function moveTo(postIds: PostIds, postId: number, index: number): PostIds {
  return postIds.filter((id) => id !== postId).toSpliced(Math.max(0, index), 0, postId)
}
