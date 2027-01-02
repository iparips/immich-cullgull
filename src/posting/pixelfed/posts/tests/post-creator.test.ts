// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../../../shared/wire/models/fetch-fn'
import { PixelfedSession } from '../../models/pixelfed-session'
import { PixelfedRequestSender } from '../../pixelfed-request-sender'
import { NewPost } from '../models/new-post'
import { PostCreator } from '../post-creator'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')
const newPost = new NewPost('Trams at night', ['6', '5'], 'key-1')

describe('PostCreator', () => {
  describe('create', () => {
    const fetchFn = vi.fn<FetchFn>()
    const creator = new PostCreator(new PixelfedRequestSender(fetchFn))
    const answerWith = (status: number, body: string) =>
      fetchFn.mockResolvedValue(new Response(body, { status }))

    beforeEach(() => {
      fetchFn.mockReset()
      answerWith(200, '{"id":"77"}')
    })

    it('sends the caption, the photos in order, public visibility and the key', async () => {
      await creator.create(session, newPost)

      const [url, init] = fetchFn.mock.calls[0]
      expect(url).toBe('https://pixelfed.example/api/v1/statuses')
      expect(init?.method).toBe('POST')
      expect(init?.headers).toMatchObject({ 'idempotency-key': 'key-1' })
      expect(JSON.parse(init?.body as string)).toEqual({
        status: 'Trams at night',
        media_ids: ['6', '5'],
        visibility: 'public',
      })
    })

    it('is created when the answer holds a post', async () => {
      const outcome = await creator.create(session, newPost)

      expect(outcome).toEqual({
        kind: 'created',
        post: { id: '77', url: 'https://pixelfed.example', createdAt: null, mediaIds: null },
      })
    })

    it.each([400, 401, 403, 404, 422, 429])(
      "is refused, with the server's words, on status %i",
      async (status) => {
        answerWith(status, '{"message":"Add alt text."}')

        const outcome = await creator.create(session, newPost)

        expect(outcome.kind).toBe('refused')
        expect(outcome).toMatchObject({ error: { status, serverMessage: 'Add alt text.' } })
      },
    )

    it.each([408, 409, 500, 502, 302])('is lost on status %i, and names it', async (status) => {
      answerWith(status, '{}')

      const outcome = await creator.create(session, newPost)

      expect(outcome).toEqual({ kind: 'lost', cause: `status ${status}` })
    })

    it('is lost when there is no answer', async () => {
      fetchFn.mockRejectedValue(new TypeError('fetch failed'))

      expect(await creator.create(session, newPost)).toEqual({ kind: 'lost', cause: 'no answer' })
    })

    it.each(['[]', '<html>'])('is lost when a 2xx answer holds no post: %s', async (body) => {
      answerWith(200, body)

      const outcome = await creator.create(session, newPost)

      expect(outcome).toEqual({ kind: 'lost', cause: 'no post in the answer' })
    })

    it.each([200, 409, 422, 500])('sends one request only, even on status %i', async (status) => {
      answerWith(status, '{}')

      await creator.create(session, newPost)

      expect(fetchFn).toHaveBeenCalledOnce()
    })
  })
})
