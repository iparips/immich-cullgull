import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aPostsView, aQueueView } from '../../../../testUtils/a-posts-view'
import type { PostsView } from '../../../../wire/models/posts-view'
import { useQueuePoll } from '../use-queue-poll'

describe('useQueuePoll', () => {
  const shown = aPostsView({ queue: aQueueView({ postIds: [1] }) })
  const changed = aPostsView({ queue: aQueueView({ postIds: [1, 2] }) })
  const renderPoll = (view: PostsView | null = shown) => {
    const fake = aPostsApi({}, changed)
    const showFn = vi.fn()
    const { rerender } = renderHook((props) => useQueuePoll(fake.api, props.view, showFn), {
      initialProps: { view },
    })
    return { fake, showFn, show: (next: PostsView) => rerender({ view: next }) }
  }
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('reads the whole view after 15 seconds when the Queue differs', async () => {
    const { fake, showFn } = renderPoll()

    await wait(14_999)
    expect(fake.readQueue).not.toHaveBeenCalled()
    await wait(1)

    expect(showFn).toHaveBeenCalledExactlyOnceWith(changed)
  })

  it('reads only the Queue while it is the same', async () => {
    const { fake, showFn } = renderPoll()
    fake.readQueue.mockResolvedValue(aQueueView({ postIds: [1] }))

    await wait(30_000)

    expect(fake.readQueue).toHaveBeenCalledTimes(2)
    expect(fake.readPosts).not.toHaveBeenCalled()
    expect(showFn).not.toHaveBeenCalled()
  })

  it('asks again after a failure', async () => {
    const { fake, showFn } = renderPoll()
    fake.readQueue.mockRejectedValueOnce(new Error('Failed to fetch'))

    await wait(15_000)
    expect(showFn).not.toHaveBeenCalled()
    await wait(15_000)

    expect(showFn).toHaveBeenCalledExactlyOnceWith(changed)
  })

  it('drops an answer that a newer view overtook', async () => {
    const { fake, showFn, show } = renderPoll()
    const { promise, resolve } = Promise.withResolvers<PostsView>()
    fake.readPosts.mockReturnValue(promise)
    await wait(15_000)

    show(aPostsView({ queue: aQueueView() }))
    resolve(changed)
    await wait(0)

    expect(showFn).not.toHaveBeenCalled()
  })

  it('still asks on time when new views keep coming', async () => {
    const { fake, show } = renderPoll()

    await wait(10_000)
    show(aPostsView({ queue: aQueueView() }))
    await wait(5_000)

    expect(fake.readQueue).toHaveBeenCalledOnce()
  })

  it('asks nothing until there is a view', async () => {
    const { fake } = renderPoll(null)

    await wait(15_000)

    expect(fake.readQueue).not.toHaveBeenCalled()
  })
})
