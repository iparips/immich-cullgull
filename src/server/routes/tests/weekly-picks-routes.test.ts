// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoIdRepository } from '../../../photo-ids'
import { MoveUndoer } from '../../moves/move-undoer'
import { PhotoArchiver } from '../../moves/photo-archiver'
import { PhotoMover } from '../../moves/photo-mover'
import { PhotoTrasher } from '../../moves/photo-trasher'
import { aFakeAlbumAdder, aFakeImmich, aFakeMistral } from '../../tests/fakes'
import { PickMerger } from '../../weekly-picks/pick-merger'
import { ScreenshotReader } from '../../weekly-picks/screenshot-reader'
import { WeeklyPicksReader } from '../../weekly-picks/weekly-picks-reader'
import { ApiRoutes } from '../api-routes'

const PHOTO = '22222222-2222-4222-8222-222222222222'
const OTHER = '33333333-3333-4333-8333-333333333333'

function buildServices() {
  const immich = aFakeImmich()
  const { sender } = aFakeMistral()
  const { markRepository, archiveRepository } = immich
  const trasher = new PhotoTrasher(immich.assetTrasher, immich.albumReader)
  const archiver = new PhotoArchiver(archiveRepository, markRepository)
  const screenshotReader = new ScreenshotReader(immich.imageReader, sender)
  return {
    ...immich,
    lookedAtRepository: new PhotoIdRepository('/nowhere'),
    photoMover: new PhotoMover(trasher, markRepository, archiveRepository, archiver),
    moveUndoer: new MoveUndoer(trasher, markRepository, archiver),
    fullSizePixelBudget: 9,
    ...aFakeAlbumAdder(),
    weeklyPicksReader: new WeeklyPicksReader(screenshotReader, new PickMerger(sender)),
  }
}

describe('WeeklyPicksRoutes', () => {
  describe('POST /api/weekly-picks', () => {
    const weeklyPicks = {
      picks: [],
      quotes: [],
      nothingFoundIds: [PHOTO],
      unusableIds: [],
      isMerged: true,
    }
    let services: ReturnType<typeof buildServices>

    const buildRequest = (body: unknown) =>
      new Request('http://localhost:2285/api/weekly-picks', {
        method: 'POST',
        body: JSON.stringify(body),
      })

    beforeEach(() => {
      services = buildServices()
      vi.spyOn(services.weeklyPicksReader, 'read').mockResolvedValue(weeklyPicks)
    })

    it("returns what the reader read, given each ID, whether it is edited, and the request's signal", async () => {
      const screenshots = [
        { id: PHOTO, isEdited: true },
        { id: OTHER, isEdited: false },
      ]
      const request = buildRequest({ screenshots })

      const response = await new ApiRoutes(services).handle(request)

      expect(services.weeklyPicksReader.read).toHaveBeenCalledWith(screenshots, request.signal)
      expect(await response?.json()).toEqual(weeklyPicks)
    })

    it('takes isEdited as false when it is not true', async () => {
      const request = buildRequest({ screenshots: [{ id: PHOTO, isEdited: 'yes' }] })

      await new ApiRoutes(services).handle(request)

      expect(services.weeklyPicksReader.read).toHaveBeenCalledWith(
        [{ id: PHOTO, isEdited: false }],
        request.signal,
      )
    })

    it('answers 400 naming the setting when there is no Mistral API key', async () => {
      const routes = new ApiRoutes({ ...services, weeklyPicksReader: null })

      const response = await routes.handle(buildRequest({ screenshots: [] }))

      expect(response?.status).toBe(400)
      expect(await response?.json()).toEqual({
        message: 'MISTRAL_API_KEY is missing. Add it to .env, then start the page again.',
      })
    })

    it.each([
      ['the body has no list of screenshots', {}],
      ['an ID is not valid', { screenshots: [{ id: '../users', isEdited: false }] }],
      ['a screenshot is null', { screenshots: [null] }],
    ])('answers 400 and reads nothing when %s', async (_, body) => {
      const response = await new ApiRoutes(services).handle(buildRequest(body))

      expect(services.weeklyPicksReader.read).not.toHaveBeenCalled()
      expect(response?.status).toBe(400)
    })
  })
})
