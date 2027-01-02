// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../../../shared/wire/models/fetch-fn'
import { PixelfedSession } from '../../models/pixelfed-session'
import { PixelfedError } from '../../pixelfed-error'
import { PixelfedRequestSender } from '../../pixelfed-request-sender'
import { UploadChecker } from '../upload-checker'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')

describe('UploadChecker', () => {
  describe('isUnused', () => {
    const fetchFn = vi.fn<FetchFn>()
    const checker = new UploadChecker(new PixelfedRequestSender(fetchFn))
    const answerWith = (status: number, body = '{"id":"5"}') =>
      fetchFn.mockReset().mockResolvedValue(new Response(body, { status }))

    it.each([200, 206])('is true when Pixelfed still has the upload: %i', async (status) => {
      answerWith(status)

      const isUnused = await checker.isUnused(session, '5')

      expect(fetchFn.mock.calls[0][0]).toBe('https://pixelfed.example/api/v1/media/5')
      expect(isUnused).toBe(true)
    })

    it('is false on 404', async () => {
      answerWith(404)

      expect(await checker.isUnused(session, '5')).toBe(false)
    })

    it('throws on any other refusal', async () => {
      answerWith(401)

      await expect(checker.isUnused(session, '5')).rejects.toMatchObject({ status: 401 })
    })

    it.each(['[]', '<html>'])('throws when a 2xx answer holds no upload: %s', async (body) => {
      answerWith(200, body)

      await expect(checker.isUnused(session, '5')).rejects.toThrow(PixelfedError)
    })
  })
})
