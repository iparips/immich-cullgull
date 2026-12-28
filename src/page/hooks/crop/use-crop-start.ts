import { useEffect, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { CropStart } from '../../../wire/models/crops/crop-start'

export interface ReadCropStart {
  /** Null until it is read, and when it cannot be. */
  start: CropStart | null
  failure: string | null
}

const NOT_READ: ReadCropStart = { start: null, failure: null }

export function useCropStart(api: PageApi, photoId: string): ReadCropStart {
  const [read, setRead] = useState({ ...NOT_READ, photoId })

  useEffect(() => {
    const closing = new AbortController()
    const show = (shown: ReadCropStart) => {
      if (!closing.signal.aborted) setRead({ ...shown, photoId })
    }
    api.readCropStart(photoId, closing.signal).then(
      (start) => show({ start, failure: null }),
      (error: Error) =>
        show({
          start: null,
          failure: `The photo could not be opened for cropping. ${error.message}`,
        }),
    )
    return () => closing.abort()
  }, [api, photoId])

  // Nothing of the photo asked for before.
  return read.photoId === photoId ? read : NOT_READ
}
