import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { anAlbumChangeOutcome } from '../../../../testUtils/an-album-change-outcome'
import type { AlbumChangeOutcome } from '../../../../wire/models/album-adds/album-change-outcome'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { UndoHistory } from '../../undo/undo-history'
import { AlbumRemoval } from '../album-removal'

const HOLIDAY = { id: 'album-1', name: 'Holiday' }
const BEACH = { id: 'album-2', name: 'Beach' }

describe('SessionAlbumRemover', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const { signal } = new AbortController()
  const keepSession = (changed: CullSession) => {
    session = changed
  }

  const getPhotoIds = () => session.state.album.photos.map(({ id }) => id)

  beforeEach(async () => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds: ['a'],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    fake.readOtherAlbums.mockResolvedValue({ a: [BEACH], b: [BEACH] })
    fake.removeFromAlbum.mockImplementation((_, photoIds) =>
      Promise.resolve(anAlbumChangeOutcome({ changedIds: [...photoIds] })),
    )
    await CullSessionFactory.open(fake.api, HOLIDAY.id, keepSession, signal)
  })

  describe('putBack', () => {
    describe('for photos taken out of another album', () => {
      beforeEach(async () => {
        await session.removeFromAlbum(['a', 'b'], BEACH)
      })

      it('holds the album as adding, and does not name it yet, until the answer', async () => {
        const returning = Promise.withResolvers<AlbumChangeOutcome>()
        fake.putBackInAlbum.mockReturnValue(returning.promise)

        const returned = session.putBackInAlbum(['a', 'b'], BEACH)

        expect(session.changingAlbums).toEqual(new Map([[BEACH.id, 'adding']]))
        expect(session.otherAlbums).toEqual({ a: [], b: [] })
        returning.resolve(anAlbumChangeOutcome())
        await returned
        expect(session.changingAlbums).toEqual(new Map())
      })

      it('names the album again, and has nothing left to undo', async () => {
        fake.putBackInAlbum.mockResolvedValue(
          anAlbumChangeOutcome({ changedIds: ['a'], unchangedIds: ['b'] }),
        )

        await session.putBackInAlbum(['a', 'b'], BEACH)

        expect(fake.putBackInAlbum.mock.calls).toEqual([[BEACH.id, ['a', 'b']]])
        expect(session.otherAlbums).toEqual({ a: [BEACH], b: [BEACH] })
        expect(session.history).toEqual(new UndoHistory())
        expect(session.message).toBe('1 photo put back in "Beach". 1 photo already in it.')
        expect(fake.readAlbum).toHaveBeenCalledOnce()
      })

      it.each([
        [
          'some',
          { changedIds: ['a'], refusals: [{ reason: 'no_permission', count: 1 }] },
          { a: [BEACH], b: [] },
          '1 photo put back in "Beach". Immich refused 1 photo, which is gone or not yours to share.',
        ],
        [
          'the whole request',
          { failure: 'Immich said no' },
          { a: [], b: [] },
          'Immich refused to put 2 photos back in "Beach". Immich said no',
        ],
      ])('says why, and has nothing left to undo, when Immich refuses %s', async (...row) => {
        const [, fields, otherAlbums, message] = row
        fake.putBackInAlbum.mockResolvedValue(anAlbumChangeOutcome(fields))

        await session.putBackInAlbum(['a', 'b'], BEACH)

        expect(session.otherAlbums).toEqual(otherAlbums)
        expect(session.history).toEqual(new UndoHistory())
        expect(session.message).toBe(message)
      })

      it('says so, and can still undo, when Immich does not answer', async () => {
        fake.putBackInAlbum.mockRejectedValue(new Error('Could not reach Immich'))

        await session.putBackInAlbum(['a', 'b'], BEACH)

        const removal = new AlbumRemoval(BEACH, ['a', 'b'], false)
        expect(session.history).toEqual(new UndoHistory([removal]))
        expect(session.message).toBe(
          'The photos could not be put back in "Beach". Could not reach Immich',
        )
      })

      it('sends nothing when there is no photo', async () => {
        await session.putBackInAlbum([], BEACH)

        expect(fake.putBackInAlbum).not.toHaveBeenCalled()
      })
    })

    describe('for a photo taken out of the open album', () => {
      beforeEach(async () => {
        await session.removeFromAlbum(['a'], HOLIDAY)
      })

      it.each([
        ['answers', () => Promise.resolve(anAlbumChangeOutcome({ changedIds: ['a'] }))],
        ['does not answer', () => Promise.reject(new Error('Could not reach Immich'))],
      ])('reads the album again, marks included, when Immich %s', async (_, answerFn) => {
        fake.putBackInAlbum.mockImplementation(answerFn)
        expect(getPhotoIds()).toEqual(['b'])

        await session.putBackInAlbum(['a'], HOLIDAY)

        expect(getPhotoIds()).toEqual(['a', 'b'])
        expect(session.state.album.culledIds).toEqual(new Set(['a']))
        expect(session.isMoving).toBe(false)
      })

      it('names the open album on no card', async () => {
        fake.putBackInAlbum.mockResolvedValue(anAlbumChangeOutcome({ changedIds: ['a'] }))

        await session.putBackInAlbum(['a'], HOLIDAY)

        expect(session.otherAlbums).toEqual({ a: [BEACH], b: [BEACH] })
      })
    })
  })
})
