import type { KeyboardEvent, PointerEvent } from 'react'
import { ThumbnailSize } from '../../../hooks/grid/thumbnails/thumbnail-size'
import type { ThumbnailSizeState } from '../../../hooks/grid/thumbnails/use-thumbnail-size'

/** Gives the keyboard back to the grid's shortcuts, wherever in the window the drag ends. */
function blurOnRelease({ currentTarget }: PointerEvent<HTMLInputElement>) {
  window.addEventListener('pointerup', () => currentTarget.blur(), { once: true })
}

/** The arrows move the slider, so they must not reach the shortcuts that move the grid's focus. */
function keepArrowKeys(event: KeyboardEvent) {
  if (event.key.startsWith('Arrow')) event.stopPropagation()
}

export function SizeSlider(props: ThumbnailSizeState) {
  return (
    <label className="thumbnail-size">
      Thumbnail size
      <input
        type="range"
        min={ThumbnailSize.SMALLEST.imageHeight}
        max={ThumbnailSize.LARGEST.imageHeight}
        step={ThumbnailSize.STEP}
        value={props.size.imageHeight}
        onChange={({ target }) => props.changeSize(new ThumbnailSize(Number(target.value)))}
        onPointerDown={blurOnRelease}
        onKeyDown={keepArrowKeys}
      />
    </label>
  )
}
