import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aPostsView, aQueueView } from '../../../../testUtils/a-posts-view'
import { ZonedTimes } from '../../../zoned-times'
import { usePosts } from '../../use-posts'
import { useQueue } from '../use-queue'

const TUESDAY = '2027-01-05T17:00:00.000Z'
const request = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [] }
const groups = [12, 13].map((postId) => aGroupView({ postId, title: `Group ${postId}` }))

describe('useQueue', () => {
  /** Lets every answer that is ready arrive. */
  const settle = () => act(() => new Promise<void>((resolveFn) => setTimeout(resolveFn)))
  const renderQueue = async () => {
    const fake = aPostsApi({}, aPostsView({ groups }))
    const times = new ZonedTimes('Europe/Paris')
    const { result } = renderHook(() => useQueue(fake.api, usePosts(fake.api), times))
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

  describe('approving group 12', () => {
    const approve = async (queue = aQueueView({ postIds: [12], dates: [TUESDAY, TUESDAY] })) => {
      window.history.replaceState(null, '', '/#/groups/12')
      const rendered = await renderQueue()
      rendered.fake.approve.mockResolvedValue(aPostsView({ groups, queue }))
      act(() => rendered.result.current.approve(groups[0], request))
      await settle()
      return rendered
    }

    it('opens the next group at its top, and says when this one goes out', async () => {
      const scrollSpy = vi.spyOn(window, 'scrollTo').mockReturnValue()

      const { fake, result } = await approve()

      expect(scrollSpy).toHaveBeenCalledExactlyOnceWith(0, 0)
      expect(fake.approve).toHaveBeenCalledExactlyOnceWith(12, request)
      expect(window.location.hash).toBe('#/groups/13')
      expect(result.current.approval?.text).toBe(
        'Group 12 goes out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1)',
      )
    })

    it('opens the Queue after the last group', async () => {
      await approve(aQueueView({ postIds: [13, 12] }))

      expect(window.location.hash).toBe('#/queue')
    })

    it('stays where the user went while the server was busy', async () => {
      window.history.replaceState(null, '', '/#/groups/12')
      const { fake, result } = await renderQueue()
      fake.approve.mockResolvedValue(aPostsView({ groups, queue: aQueueView({ postIds: [12] }) }))

      act(() => result.current.approve(groups[0], request))
      window.history.replaceState(null, '', '/#/history')
      await settle()

      expect(window.location.hash).toBe('#/history')
    })

    it('takes it out again from "Undo", and then has nothing to take back', async () => {
      const { fake, result } = await approve()

      act(() => result.current.approval?.undo())
      await settle()

      expect(fake.takeOutOfQueue).toHaveBeenCalledExactlyOnceWith(12)
      expect(result.current.approval).toBeNull()
    })

    it('says why it could not be taken back', async () => {
      const { fake, result } = await approve()
      fake.takeOutOfQueue.mockRejectedValue(new Error('It is being published.'))

      act(() => result.current.approval?.undo())
      await settle()

      expect(result.current.approval?.text).toBe('It is being published.')
    })

    it('keeps the refusal, and stays on the page, when the server refuses', async () => {
      window.history.replaceState(null, '', '/#/groups/12')
      const { fake, result } = await renderQueue()
      fake.approve.mockRejectedValue(new Error('This group changed.'))

      act(() => result.current.approve(groups[0], request))
      await settle()

      expect(result.current.refusal).toBe('This group changed.')
      expect(result.current.approval).toBeNull()
      expect(window.location.hash).toBe('#/groups/12')
    })
  })
})
