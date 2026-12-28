import { afterEach, describe, expect, it, vi } from 'vitest'
import { TextMeasurer } from '../text-measurer'

describe('TextMeasurer', () => {
  describe('measure', () => {
    const useContext = (context: object | null) =>
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('returns Infinity when there is no canvas', () => {
      useContext(null)

      expect(TextMeasurer.measure('Beach', '14px Arial')).toBe(Infinity)
    })

    it('returns the width in the font given', () => {
      const context = { font: '', measureText: vi.fn(() => ({ width: 42 })) }
      useContext(context)

      const width = TextMeasurer.measure('Beach', '14px Arial')

      expect(context.measureText.mock.calls).toEqual([['Beach']])
      expect(context.font).toBe('14px Arial')
      expect(width).toBe(42)
    })
  })
})
