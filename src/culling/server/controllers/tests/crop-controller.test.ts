// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { CropRequest, CropUndoRequest } from '../../../wire/models/crops/crop-requests'
import type { CropStart } from '../../../wire/models/crops/crop-start'
import { aFakeAlbumAdder, aFakeCropService, aFakeImmich } from '../../tests/fakes'
import { ApiRouter } from '../api-router'
import type { ApiServices } from '../route'

const PHOTO = '22222222-2222-4222-8222-222222222222'
const PATH = `/api/crops/${PHOTO}`
const REQUEST: CropRequest = {
  frame: { centreX: 5, centreY: 6, width: 3, height: 2, tilt: 0 },
  mark: 'picked',
}
const UNDO: CropUndoRequest = { kind: 'edit', edits: [] }

describe('CropController', () => {
  let fake: ReturnType<typeof aFakeCropService>
  let router: ApiRouter

  const send = (method: string, path: string, body?: unknown) =>
    router.handle(
      new Request(`http://localhost:2285${path}`, { method, body: JSON.stringify(body) }),
    )

  beforeEach(() => {
    fake = aFakeCropService()
    const services = { ...aFakeImmich(), ...aFakeAlbumAdder(), ...fake }
    router = new ApiRouter(services as unknown as ApiServices)
  })

  it('answers how a crop starts', async () => {
    const start: CropStart = {
      size: { width: 30, height: 20 },
      turn: { isMirrored: false, degrees: 0 },
      savedFrame: null,
      isLivePhoto: false,
    }
    fake.readCropStart.mockResolvedValue(start)

    const response = await send('GET', PATH)

    expect(fake.readCropStart.mock.calls).toEqual([[PHOTO]])
    expect(await response?.json()).toEqual(start)
  })

  it('saves a crop, and answers its outcome', async () => {
    const outcome = { photo: aPhoto(), undo: UNDO, failure: null }
    fake.saveCrop.mockResolvedValue(outcome)

    const response = await send('POST', PATH, REQUEST)

    expect(fake.saveCrop.mock.calls).toEqual([[PHOTO, REQUEST]])
    expect(await response?.json()).toEqual(outcome)
  })

  it('undoes a crop, and answers the photo', async () => {
    const undone = { photo: aPhoto(), failure: null }
    fake.undoCrop.mockResolvedValue(undone)

    const response = await send('POST', `${PATH}/undo`, UNDO)

    expect(fake.undoCrop.mock.calls).toEqual([[PHOTO, UNDO]])
    expect(await response?.json()).toEqual(undone)
  })

  it.each([
    ['reading an ID that is not one', 'GET', '/api/crops/x', undefined],
    ['saving with an ID that is not one', 'POST', '/api/crops/x', REQUEST],
    ['undoing with an ID that is not one', 'POST', '/api/crops/x/undo', UNDO],
    ['saving without a frame', 'POST', PATH, { mark: 'none' }],
    ['undoing an unknown kind', 'POST', `${PATH}/undo`, { kind: 'other' }],
  ])('answers 400, and calls nothing, for %s', async (_, method, path, body) => {
    const response = await send(method, path, body)

    expect(response?.status).toBe(400)
    expect(fake.readCropStart).not.toHaveBeenCalled()
    expect(fake.saveCrop).not.toHaveBeenCalled()
    expect(fake.undoCrop).not.toHaveBeenCalled()
  })
})
