import { vi } from 'vitest'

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
