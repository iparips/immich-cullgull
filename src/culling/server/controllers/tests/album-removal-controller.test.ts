// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aFakeAlbumAdder, aFakeImmich } from '../../tests/fakes'
import { ApiRouter } from '../api-router'
import type { ApiServices } from '../route'

const ALBUM = '11111111-1111-4111-8111-111111111111'
const PHOTO = '22222222-2222-4222-8222-222222222222'
const OUTCOME = {
  albumId: ALBUM,
  changedIds: [PHOTO],
  unchangedIds: [],
  refusals: [],
  failure: null,
}

describe('AlbumRemovalController', () => {
  let router: ApiRouter
  let spies: Record<'remove' | 'putBack', ReturnType<typeof vi.fn>>

  const send = (path: string, body: unknown) =>
    router.handle(
      new Request(`http://localhost:2285${path}`, { method: 'POST', body: JSON.stringify(body) }),
    )

  beforeEach(() => {
    const fake = aFakeAlbumAdder()
    spies = {
      remove: vi.spyOn(fake.albumRemover, 'remove').mockResolvedValue(OUTCOME),
      putBack: vi.spyOn(fake.albumRemover, 'putBack').mockResolvedValue(OUTCOME),
    }
    router = new ApiRouter({ ...aFakeImmich(), ...fake } as unknown as ApiServices)
  })

  describe.each([
    ['remove-photos', 'remove'],
    ['put-back-photos', 'putBack'],
  ] as const)('%s', (path, method) => {
    it('passes on the album and its photos, and returns the outcome', async () => {
      const response = await send(`/api/albums/${ALBUM}/${path}`, { photoIds: [PHOTO] })

      expect(spies[method].mock.calls).toEqual([[ALBUM, [PHOTO]]])
      expect(await response?.json()).toEqual(OUTCOME)
    })

    it.each([
      ['a malformed album ID', 'not-a-uuid', PHOTO],
      ['the timeline', 'timeline', PHOTO],
      ['a malformed photo ID', ALBUM, 'not-a-uuid'],
    ])('answers 400 and passes nothing on for %s', async (_, albumId, photoId) => {
      const response = await send(`/api/albums/${albumId}/${path}`, { photoIds: [photoId] })

      expect(spies[method]).not.toHaveBeenCalled()
      expect(response?.status).toBe(400)
    })
  })
})
