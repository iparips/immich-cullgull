import { useState } from 'react'
import type { GroupPhotoView } from '../../../wire/models/posts-view'
import { PhotoOrder } from './photo-order'
import { type Drag, useDrag } from './use-drag'

export interface Reordering extends Drag {
  /** In the order to show. */
  photos: readonly GroupPhotoView[]
  isReordering: boolean
  isSaving: boolean
  failure: string | null
  start: () => void
  move: (assetId: string, index: number) => void
  /** Ends the reordering once saved. When that fails, the order stays as the user has it. */
  save: () => void
}

/** saveFn has to have shown the new order by the time it is done. */
export function useReordering(
  savedPhotos: readonly GroupPhotoView[],
  saveFn: (assetIds: readonly string[]) => Promise<void>,
): Reordering {
  const [order, setOrder] = useState<PhotoOrder | null>(null)
  const photos = order?.arrange(savedPhotos) ?? savedPhotos
  const shown = PhotoOrder.buildFrom(photos)
  const { run, ...saving } = useSaving()
  const move = (assetId: string, index: number) => setOrder(shown.move(assetId, index))
  const drag = useDrag((draggedId, overId) => move(draggedId, shown.assetIds.indexOf(overId)), {
    attribute: 'data-asset-id',
  })
  const save = () => {
    // An order nobody changed stays by time, so that a later photo finds its place in it.
    const isChanged = !shown.isSameAs(PhotoOrder.buildFrom(savedPhotos))
    run(isChanged ? saveFn(shown.assetIds) : Promise.resolve(), () => setOrder(null))
  }
  const start = () => setOrder(shown)
  return { ...saving, ...drag, photos, isReordering: order !== null, start, move, save }
}

function useSaving() {
  const [isSaving, setIsSaving] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const run = (answer: Promise<void>, onSaved: () => void) => {
    setFailure(null)
    setIsSaving(true)
    void answer
      .then(onSaved, (error: Error) => setFailure(error.message))
      .finally(() => setIsSaving(false))
  }
  return { isSaving, failure, run }
}
