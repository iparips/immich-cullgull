import { describe, expect, it, vi } from 'vitest'
import { JsonClient } from '../../../shared/page-client'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { PostsApi } from '../posts-api'

describe('PostsApi', () => {
  it('returns the connection from readConnection', async () => {
    const view = { account: null, signInFailure: null }
    const fetchFn = vi.fn<FetchFn>().mockResolvedValue(Response.json(view))

    const answer = await new PostsApi(new JsonClient(fetchFn)).readConnection()

    expect(fetchFn).toHaveBeenCalledWith('/api/connection', {})
    expect(answer).toEqual(view)
  })

  it('posts the server from startSignIn', async () => {
    const fetchFn = vi.fn<FetchFn>().mockResolvedValue(new Response(null, { status: 204 }))

    await new PostsApi(new JsonClient(fetchFn)).startSignIn('pixelfed.example')

    expect(fetchFn).toHaveBeenCalledWith('/api/sign-in', {
      method: 'POST',
      body: '{"server":"pixelfed.example"}',
    })
  })
})
