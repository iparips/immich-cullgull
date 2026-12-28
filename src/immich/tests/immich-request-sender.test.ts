// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../wire/models/fetch-fn'
import { ImmichError } from '../immich-error'
import { ImmichRequestSender } from '../immich-request-sender'

describe('ImmichRequestSender', () => {
  const fetchFn = vi.fn<FetchFn>()
  const sender = new ImmichRequestSender('http://immich.test', 'secret-key', fetchFn)

  beforeEach(() => {
    fetchFn.mockReset()
  })

  describe('sendJson', () => {
    it('returns the JSON, having sent the key and body, when Immich answers 200', async () => {
      fetchFn.mockResolvedValue(Response.json({ id: 'tag-1' }))

      const answer = await sender.sendJson('PUT', '/api/tags', { tags: ['pick'] })

      expect(fetchFn).toHaveBeenCalledWith('http://immich.test/api/tags', {
        method: 'PUT',
        headers: { 'x-api-key': 'secret-key', 'content-type': 'application/json' },
        body: '{"tags":["pick"]}',
      })
      expect(answer).toEqual({ id: 'tag-1' })
    })

    it('sends one slash before the path when the server address ends in a slash', async () => {
      fetchFn.mockResolvedValue(Response.json({}))

      await new ImmichRequestSender('http://immich.test/', 'key', fetchFn).sendJson('GET', '/api/x')

      expect(fetchFn.mock.calls[0][0]).toBe('http://immich.test/api/x')
    })

    it('returns undefined when Immich answers 204', async () => {
      fetchFn.mockResolvedValue(new Response(null, { status: 204 }))

      expect(await sender.sendJson('DELETE', '/api/assets')).toBeUndefined()
    })

    it('throws ImmichError saying the API key was rejected when Immich answers 401', async () => {
      fetchFn.mockResolvedValue(new Response('', { status: 401 }))

      await expect(sender.sendJson('GET', '/api/albums')).rejects.toEqual(
        new ImmichError('Immich rejected the API key', 401),
      )
    })

    it('throws ImmichError with the status when Immich answers another error', async () => {
      fetchFn.mockResolvedValue(new Response('', { status: 500 }))

      await expect(sender.sendJson('GET', '/api/albums')).rejects.toEqual(
        new ImmichError('Immich answered 500 to GET /api/albums', 500),
      )
    })

    it.each([
      ['its message', { message: 'Asset not found' }, 'Asset not found'],
      ['its messages, joined', { message: ['No width', 'No height'] }, 'No width, No height'],
      ['none when it has no message', {}, null],
    ])('gives the reason in the answer: %s', async (_, body, reason) => {
      fetchFn.mockResolvedValue(Response.json(body, { status: 400 }))

      const refusal = sender.sendJson('GET', '/api/albums').catch((error: unknown) => error)

      expect(await refusal).toMatchObject({
        message: 'Immich answered 400 to GET /api/albums',
        reason,
      })
    })

    it('gives no reason when the answer is no JSON', async () => {
      fetchFn.mockResolvedValue(new Response('<html>', { status: 500 }))

      const refusal = sender.sendJson('GET', '/api/albums').catch((error: unknown) => error)

      expect(await refusal).toMatchObject({ reason: null })
    })

    it('throws ImmichError naming the address and not the key when Immich cannot be reached', async () => {
      fetchFn.mockRejectedValue(new TypeError('fetch failed'))

      await expect(sender.sendJson('GET', '/api/albums')).rejects.toEqual(
        new ImmichError('Could not reach Immich at http://immich.test', null),
      )
    })
  })

  describe('sendForm', () => {
    it('sends the form with the key alone in the headers, and returns the JSON', async () => {
      const form = new FormData()
      fetchFn.mockResolvedValue(Response.json({ id: 'photo-1' }))

      const answer = await sender.sendForm('/api/assets', form)

      expect(fetchFn.mock.calls).toEqual([
        [
          'http://immich.test/api/assets',
          { method: 'POST', headers: { 'x-api-key': 'secret-key' }, body: form },
        ],
      ])
      expect(answer).toEqual({ id: 'photo-1' })
    })
  })

  describe('fetchImage', () => {
    it('returns the response with its body unread when Immich answers 200', async () => {
      const image = new Response('pixels')
      const { signal } = new AbortController()
      fetchFn.mockResolvedValue(image)

      const response = await sender.fetchImage('/api/assets/1/thumbnail', signal)

      expect(fetchFn).toHaveBeenCalledWith('http://immich.test/api/assets/1/thumbnail', {
        method: 'GET',
        headers: { 'x-api-key': 'secret-key' },
        signal,
      })
      expect(response).toBe(image)
      expect(response.bodyUsed).toBe(false)
    })

    it('throws ImmichError when Immich answers 404', async () => {
      fetchFn.mockResolvedValue(new Response('', { status: 404 }))

      await expect(sender.fetchImage('/x', new AbortController().signal)).rejects.toEqual(
        new ImmichError('Immich answered 404 to GET /x', 404),
      )
    })

    it('passes the abort error on unchanged when the signal aborts', async () => {
      const abortError = new DOMException('Aborted', 'AbortError')
      fetchFn.mockRejectedValue(abortError)

      await expect(sender.fetchImage('/x', AbortSignal.abort())).rejects.toBe(abortError)
    })
  })
})
