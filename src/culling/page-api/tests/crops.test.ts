import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { CropRequest, CropUndoRequest } from '../../wire/models/crops/crop-requests'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { PageApi } from '../page-api'

const REQUEST: CropRequest = {
  frame: { centreX: 5, centreY: 6, width: 3, height: 2, tilt: 0 },
  mark: 'none',
}
const UNDO: CropUndoRequest = { kind: 'edit', edits: [] }

describe('PageApi, for crops', () => {
  const fetchFn = vi.fn<FetchFn>()
  const api = new PageApi(fetchFn)

  beforeEach(() => {
    fetchFn.mockReset()
  })

  it('returns how a crop starts from readCropStart, which the signal stops', async () => {
    const start = { size: { width: 30, height: 20 } }
    const { signal } = new AbortController()
    fetchFn.mockResolvedValue(Response.json(start))

    const answer = await api.readCropStart('photo-1', signal)

    expect(fetchFn.mock.calls).toEqual([['/api/crops/photo-1', { signal }]])
    expect(answer).toEqual(start)
  })

  it.each([
    ['saveCrop', '/api/crops/photo-1', REQUEST],
    ['undoCrop', '/api/crops/photo-1/undo', UNDO],
  ] as const)('sends its request from %s, and returns the answer', async (method, path, body) => {
    const outcome = { photo: aPhoto(), failure: null }
    fetchFn.mockResolvedValue(Response.json(outcome))

    const answer = await (method === 'saveCrop'
      ? api.saveCrop('photo-1', REQUEST)
      : api.undoCrop('photo-1', UNDO))

    const [url, init] = fetchFn.mock.calls[0]
    expect([url, init?.method, JSON.parse(init?.body as string)]).toEqual([path, 'POST', body])
    expect(answer).toEqual(outcome)
  })
})
