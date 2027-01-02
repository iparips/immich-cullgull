import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../wire/models/fetch-fn'
import { JsonClient } from '../json-client'

describe('JsonClient', () => {
  const fetchFn = vi.fn<FetchFn>()
  const client = new JsonClient(fetchFn)

  beforeEach(() => {
    fetchFn.mockReset().mockResolvedValue(Response.json({ name: 'Trams' }))
  })

  it("returns the answer's JSON from readJson, passing the signal on", async () => {
    const { signal } = new AbortController()

    const answer = await client.readJson('/api/things', signal)

    expect(fetchFn).toHaveBeenCalledWith('/api/things', { signal })
    expect(answer).toEqual({ name: 'Trams' })
  })

  it('sends the body as JSON by POST from postJson', async () => {
    const answer = await client.postJson('/api/things', { count: 2 })

    expect(fetchFn).toHaveBeenCalledWith('/api/things', {
      method: 'POST',
      body: '{"count":2}',
      signal: undefined,
    })
    expect(answer).toEqual({ name: 'Trams' })
  })

  it('sends the body as JSON by PUT from putJson', async () => {
    const answer = await client.putJson('/api/things', { count: 2 })

    expect(fetchFn).toHaveBeenCalledWith('/api/things', { method: 'PUT', body: '{"count":2}' })
    expect(answer).toEqual({ name: 'Trams' })
  })

  it("throws the server's message when it refuses", async () => {
    fetchFn.mockResolvedValue(Response.json({ message: 'Not now.' }, { status: 409 }))

    await expect(client.send('/api/things', {})).rejects.toThrow('Not now.')
  })
})
