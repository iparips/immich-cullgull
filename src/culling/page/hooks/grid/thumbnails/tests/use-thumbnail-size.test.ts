import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ThumbnailSize } from '../thumbnail-size'
import { ThumbnailSizeRepository } from '../thumbnail-size-repository'
import { useThumbnailSize } from '../use-thumbnail-size'

describe('useThumbnailSize', () => {
  afterEach(cleanup)

  it('starts at the size stored', () => {
    ThumbnailSizeRepository.save(new ThumbnailSize(320))

    const { result } = renderHook(useThumbnailSize)

    expect(result.current.size).toEqual(new ThumbnailSize(320))
  })

  describe('on a change', () => {
    const changeTo = (size: ThumbnailSize) => {
      const { result } = renderHook(useThumbnailSize)
      act(() => result.current.changeSize(size))
      return result.current
    }

    it('gives the new size', () => {
      const size = new ThumbnailSize(400)

      expect(changeTo(size).size).toBe(size)
    })

    it('stores it', () => {
      changeTo(new ThumbnailSize(400))

      expect(ThumbnailSizeRepository.read()).toEqual(new ThumbnailSize(400))
    })
  })
})
