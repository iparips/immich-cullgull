import { vi } from 'vitest'

/**
 * Lays .grid out in that many columns of the smallest cells, 100px down the page, and gives every
 * other element no height. Returns the function that takes the layout away.
 */
export function stubGridLayout(columnCount: number): () => void {
  const style = document.createElement('style')
  // Written out, since happy-dom reads repeat() back as it is.
  const widths = Array.from({ length: columnCount }, () => '200px').join(' ')
  style.textContent = `.grid { grid-template-columns: ${widths}; --cell-height: 304px }`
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
