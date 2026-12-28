import { vi } from 'vitest'
import { CardLines } from '../page/hooks/grid/card/card-lines'
import { TextMeasurer } from '../page/hooks/grid/card/text-measurer'

/** happy-dom does no layout, so every element measures this size at the page's top left. */
export function stubElementSize(width: number, height: number) {
  return vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue(DOMRect.fromRect({ width, height }))
}

/** happy-dom never fires a ResizeObserver. Returns the function that fires every one. */
export function stubResizeObserver(): () => void {
  const callbacks = new Set<() => void>()
  class FakeResizeObserver {
    constructor(private readonly callbackFn: () => void) {}
    observe() {
      callbacks.add(this.callbackFn)
    }
    disconnect() {
      callbacks.delete(this.callbackFn)
    }
  }
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  return () => callbacks.forEach((callbackFn) => callbackFn())
}

/** Gives every card's list room for that many lines, each as wide as that many letters. */
export function stubCardRoom(lineCount: number, width: number): void {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
    lineCount * CardLines.LINE_HEIGHT,
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width)
  vi.spyOn(TextMeasurer, 'measure').mockImplementation((text) => text.length)
}

/**
 * Lays .grid out in that many columns, 100px down the page, and gives every other element no
 * height. Returns the function that takes the layout away.
 */
export function stubGridLayout(columnCount: number): () => void {
  const style = document.createElement('style')
  // Written out, since happy-dom reads repeat() back as it is.
  const widths = Array.from({ length: columnCount }, () => '200px').join(' ')
  style.textContent = `.grid { grid-template-columns: ${widths} }`
  document.head.append(style)
  const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const isGrid = this.classList.contains('grid')
    return DOMRect.fromRect({ y: isGrid ? 100 - window.scrollY : 0 })
  })
  return () => {
    style.remove()
    spy.mockRestore()
    window.scrollTo(0, 0)
  }
}
