import { beforeEach, describe, expect, it, vi } from 'vitest'
import { JsonClient } from '../../../shared/page-client'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { aPostsView } from '../../testUtils/a-posts-view'
import { QueueApi } from '../queue-api'

describe('QueueApi', () => {
  const view = aPostsView()
  const fetchFn = vi.fn<FetchFn>()
  const api = new QueueApi(new JsonClient(fetchFn))

  beforeEach(() => {
    fetchFn.mockReset()
    fetchFn.mockImplementation(() => Promise.resolve(Response.json(view)))
  })

  it('returns the Queue alone from readQueue', async () => {
    fetchFn.mockResolvedValue(Response.json(view.queue))

    const answer = await api.readQueue()

    expect(fetchFn).toHaveBeenCalledWith('/api/queue', {})
    expect(answer).toEqual(view.queue)
  })

  it.each([
    ['takeOutOfQueue', '/api/queue/12', { method: 'DELETE' }],
    ['dismissRemoval', '/api/queue/removals/12', { method: 'DELETE' }],
    ['pauseQueue', '/api/queue/pause', { method: 'POST', body: '{}' }],
    ['resumeQueue', '/api/queue/resume', { method: 'POST', body: '{}' }],
  ] as const)('sends its request from %s, and returns the view', async (name, path, init) => {
    const answer = await api[name](12)

    expect(fetchFn).toHaveBeenCalledWith(path, init)
    expect(answer).toEqual(view)
  })

  it('posts what was on the screen from approve, and returns the view', async () => {
    const request = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [] }

    const answer = await api.approve(12, request)

    expect(fetchFn).toHaveBeenCalledWith('/api/queue/12', {
      method: 'POST',
      body: JSON.stringify(request),
    })
    expect(answer).toEqual(view)
  })

  it('puts the order from saveQueueOrder, and returns the view', async () => {
    const answer = await api.saveQueueOrder([13, 12])

    expect(fetchFn).toHaveBeenCalledWith('/api/queue/order', {
      method: 'PUT',
      body: '{"postIds":[13,12]}',
    })
    expect(answer).toEqual(view)
  })

  it('puts the posting times from savePostingTimes, and returns the view', async () => {
    const times = { weekdays: [1], clockTime: '18:00', timeZone: 'Europe/Paris' }

    const answer = await api.savePostingTimes(times)

    expect(fetchFn).toHaveBeenCalledWith('/api/posting-times', {
      method: 'PUT',
      body: JSON.stringify(times),
    })
    expect(answer).toEqual(view)
  })
})
