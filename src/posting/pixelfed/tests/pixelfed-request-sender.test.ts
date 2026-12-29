// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { PixelfedSession } from '../models/pixelfed-session'
import { type PixelfedCall, PixelfedRequestSender } from '../pixelfed-request-sender'

const server = 'https://pixelfed.example'
const visitor = new PixelfedSession(server, null)
const call: PixelfedCall = { method: 'GET', path: '/api/v2/instance' }

const post: PixelfedCall = {
  method: 'POST',
  path: '/api/v1/statuses',
  body: { status: 'Trams' },
  headers: { 'idempotency-key': 'key-1' },
}

describe('PixelfedRequestSender', () => {
  describe('sendJson', () => {
    const fetchFn = vi.fn<FetchFn>()
    const sender = new PixelfedRequestSender(fetchFn)

    beforeEach(() => {
      fetchFn.mockReset().mockResolvedValue(Response.json({ id: '1' }))
    })

    it('sends the token and the body, with the extra headers, and returns the JSON', async () => {
      const answer = await sender.sendJson(new PixelfedSession(server, 'a-token'), post)

      expect(fetchFn).toHaveBeenCalledWith('https://pixelfed.example/api/v1/statuses', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          authorization: 'Bearer a-token',
          'idempotency-key': 'key-1',
        },
        body: '{"status":"Trams"}',
        redirect: 'manual',
        signal: expect.any(AbortSignal),
      })
      expect(answer).toEqual({ id: '1' })
    })

    it('sends no authorisation header when there is no token', async () => {
      await sender.sendJson(visitor, call)

      expect(fetchFn.mock.calls[0][1].headers).toEqual({ accept: 'application/json' })
    })

    it('leaves the content type to fetch when the body is a form', async () => {
      const body = new FormData()

      await sender.sendJson(visitor, { ...call, method: 'POST', body })

      const init = fetchFn.mock.calls[0][1]
      expect(init.headers).toEqual({ accept: 'application/json' })
      expect(init.body).toBe(body)
    })

    it('throws with a null status when the server does not answer in time', async () => {
      fetchFn.mockImplementation(
        (_, { signal }) =>
          new Promise((resolveFn, rejectFn) =>
            signal?.addEventListener('abort', () => rejectFn(signal.reason as Error)),
          ),
      )

      await expect(sender.sendJson(visitor, { ...call, timeoutMs: 1 })).rejects.toMatchObject({
        message: 'Could not reach pixelfed.example.',
        status: null,
      })
    })

    it('names the host the server redirects to', async () => {
      const headers = { location: 'https://www.pixelfed.example/api/v2/instance' }
      fetchFn.mockResolvedValue(new Response(null, { status: 301, headers }))

      await expect(sender.sendJson(visitor, call)).rejects.toMatchObject({
        message: 'pixelfed.example sends its visitors to www.pixelfed.example. Try that address.',
        status: 301,
      })
    })

    it('does not name the server itself when it redirects to another of its pages', async () => {
      const headers = { location: '/login' }
      fetchFn.mockResolvedValue(new Response(null, { status: 302, headers }))

      await expect(sender.sendJson(visitor, call)).rejects.toMatchObject({
        message: 'pixelfed.example did not answer as a Pixelfed server does.',
        status: 302,
      })
    })

    it.each([
      [
        'error and error_description',
        { error: 'invalid_client', error_description: 'Client authentication failed' },
        { code: 'invalid_client', serverMessage: 'Client authentication failed' },
      ],
      [
        'a sentence in error',
        { error: 'App registration is closed' },
        { code: null, serverMessage: 'App registration is closed' },
      ],
      [
        'a message field',
        { message: 'Unauthenticated.' },
        { code: null, serverMessage: 'Unauthenticated.' },
      ],
      [
        'over 200 characters',
        { message: 'a'.repeat(201) },
        { code: null, serverMessage: 'a'.repeat(200) },
      ],
    ])("carries the server's words when it refuses with %s", async (_, answer, expected) => {
      fetchFn.mockResolvedValue(Response.json(answer, { status: 422 }))

      await expect(sender.sendJson(visitor, call)).rejects.toMatchObject({
        name: 'PixelfedError',
        message: 'pixelfed.example answered 422.',
        status: 422,
        ...expected,
      })
    })

    it('carries no message from the server when it refuses with a page of HTML', async () => {
      fetchFn.mockResolvedValue(new Response('<h1>Not found</h1>', { status: 404 }))

      await expect(sender.sendJson(visitor, call)).rejects.toMatchObject({
        message: 'pixelfed.example did not answer as a Pixelfed server does.',
        status: 404,
        serverMessage: null,
      })
    })

    it('returns null when a 2xx answer is not JSON', async () => {
      fetchFn.mockResolvedValue(new Response('<h1>Welcome</h1>'))

      expect(await sender.sendJson(visitor, call)).toBeNull()
    })
  })
})
