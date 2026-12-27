import { type RefObject, useEffect, useState } from 'react'
import type { FullSizeLoader } from '../../compare'
import type { Photo } from '../../wire/models/photo'
import { ViewportController } from '../viewport/viewport-controller'
import { ViewportGestures } from '../viewport/viewport-gestures'

export type ViewportControls = Pick<ViewportController, 'zoomBy' | 'moveBy' | 'reset'>

/** Zooms and moves every photo in the area together, without going through React. */
export function useViewport(
  area: RefObject<HTMLElement | null>,
  photos: readonly Photo[],
  loader: FullSizeLoader,
): ViewportControls {
  const [controller] = useState(() => new ViewportController())

  // After every render, since a photo may have opened, closed, or left the view.
  useEffect(() => {
    if (area.current) controller.showPhotos(area.current, photos, loader)
  })
  useEffect(
    () => (area.current ? ViewportGestures.listen(area.current, controller) : undefined),
    [area, controller],
  )

  return controller
}
