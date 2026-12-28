import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCopy } from '../use-copy'

describe('useCopy', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()

  beforeEach(() => {
    vi.stubGlobal('navigator', { clipboard: { writeText } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('copy', () => {
    it.each([
      ['true when the browser copied', () => Promise.resolve(), true],
      ['false when it refused', () => Promise.reject(new Error('denied')), false],
    ])('returns %s', async (_, writeFn, expected) => {
      writeText.mockImplementation(writeFn)
      const { result } = renderHook(() => useCopy('some text'))

      const isCopied = await act(() => result.current.copy())

      expect(writeText).toHaveBeenCalledWith('some text')
      expect(isCopied).toBe(expected)
    })
  })
})
