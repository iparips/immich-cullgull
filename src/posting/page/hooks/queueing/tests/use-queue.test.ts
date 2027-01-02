import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { usePosts } from '../../use-posts'
import { useQueue } from '../use-queue'

describe('useQueue', () => {
  /** Lets every answer that is ready arrive. */
  const settle = () => act(() => new Promise<void>((resolveFn) => setTimeout(resolveFn)))
  const renderQueue = async () => {
    const fake = aPostsApi()
    const { result } = renderHook(() => useQueue(fake.api, usePosts(fake.api)))
    await settle()
    return { fake, result }
  }

  it('keeps a refusal until another page opens', async () => {
    const { fake, result } = await renderQueue()
    fake.pauseQueue.mockRejectedValue(new Error('No'))

    act(() => result.current.pause())
    await settle()
    expect(result.current.refusal).toBe('No')
    act(() => void window.dispatchEvent(new Event('hashchange')))

    expect(result.current.refusal).toBeNull()
  })

  it('is changing until the last of its requests is answered', async () => {
    const { fake, result } = await renderQueue()
    fake.pauseQueue.mockReturnValue(new Promise(() => {}))

    act(() => {
      result.current.pause()
      result.current.dismiss(1)
    })
    await settle()

    expect(result.current.isChanging).toBe(true)
  })
})
