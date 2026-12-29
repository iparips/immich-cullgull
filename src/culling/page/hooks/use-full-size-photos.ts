import { useEffect, useReducer, useState } from 'react'
import { FullSizeLoader, PhotoDecoder } from '../../compare'
import type { PageApi } from '../../page-api'
import type { Photo } from '../../../shared/wire/models/photo'

/**
 * A FullSizeLoader for as long as the component is mounted, rendering it again as photos open.
 * Give the component a key per group, so that each group has a loader of its own. The photos open
 * are those in shownIds, separated by spaces so that an unchanged list is equal to the last.
 */
export function useFullSizePhotos(
  api: PageApi,
  photos: readonly Photo[],
  shownIds: string,
  budget: number,
): FullSizeLoader {
  const [, renderAgain] = useReducer((count: number) => count + 1, 0)
  const [loader] = useState(() => {
    const downloadFn = (photo: Photo, signal: AbortSignal) => api.downloadFullSize(photo, signal)
    const decodeFn = PhotoDecoder.decode
    return new FullSizeLoader({ downloadFn, decodeFn, onChange: renderAgain }, budget)
  })

  useEffect(() => {
    loader.open(photos)
    return () => loader.close()
  }, [loader])
  useEffect(() => loader.setShown(shownIds.split(' ').filter(Boolean)), [loader, shownIds])

  return loader
}
