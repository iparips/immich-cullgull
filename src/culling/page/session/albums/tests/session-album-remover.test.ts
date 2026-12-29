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
const PRINTS = { id: 'album-3', name: 'Prints' }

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
      photos: ['a', 'b', 'c'].map((id) => aPhoto({ id })),
      pickedIds: ['c'],
      culledIds: ['a'],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    fake.readOtherAlbums.mockResolvedValue({ a: [BEACH, PRINTS], b: [BEACH] })
    await CullSessionFactory.open(fake.api, HOLIDAY.id, keepSession, signal)
  })

  describe('remove', () => {
    describe('while photos are being taken out of another album', () => {
      let answer: (outcome: AlbumChangeOutcome) => Promise<unknown>

      beforeEach(() => {
        const removing = Promise.withResolvers<AlbumChangeOutcome>()
        fake.removeFromAlbum.mockReturnValueOnce(removing.promise)
        const removed = session.removeFromAlbum(['a', 'b'], BEACH)
        answer = (outcome) => {
          removing.resolve(outcome)
          return removed
        }
      })

      it('holds the album as removing, and leaves the cards and the history as they were', () => {
        expect(session.changingAlbums).toEqual(new Map([[BEACH.id, 'removing']]))
        expect(session.otherAlbums).toEqual({ a: [BEACH, PRINTS], b: [BEACH] })
        expect(session.isMoving).toBe(false)
        expect(session.history).toEqual(new UndoHistory())
      })

      it('ignores another change to that album', async () => {
        await session.addToAlbum(['c'], BEACH)
        await session.putBackInAlbum(['c'], BEACH)
        const removedIds = await session.removeFromAlbum(['a'], BEACH)

        expect(removedIds).toEqual([])
        expect(fake.putBackInAlbum).not.toHaveBeenCalled()
        expect(fake.addToAlbum).not.toHaveBeenCalled()
        expect(fake.removeFromAlbum).toHaveBeenCalledOnce()
      })

      it('takes photos out of another album, and keeps both messages', async () => {
        fake.removeFromAlbum.mockResolvedValueOnce(anAlbumChangeOutcome({ changedIds: ['a'] }))

        await session.removeFromAlbum(['a'], PRINTS)
        expect(session.changingAlbums).toEqual(new Map([[BEACH.id, 'removing']]))
        await answer(anAlbumChangeOutcome({ changedIds: ['a', 'b'] }))

        expect(session.otherAlbums).toEqual({ a: [], b: [] })
        expect(session.message).toBe(
          '1 photo taken out of "Prints". 2 photos taken out of "Beach".',
        )
      })
    })

    it('drops the album for those out of it, and returns and remembers those that came out', async () => {
      const { state } = session
      fake.removeFromAlbum.mockResolvedValue(
        anAlbumChangeOutcome({ changedIds: ['a'], unchangedIds: ['b'] }),
      )

      const removedIds = await session.removeFromAlbum(['a', 'b'], BEACH)

      expect(fake.removeFromAlbum.mock.calls).toEqual([[BEACH.id, ['a', 'b']]])
      expect(removedIds).toEqual(['a'])
      expect(session.otherAlbums).toEqual({ a: [PRINTS], b: [] })
      expect(session.state).toBe(state)
      expect(session.history).toEqual(new UndoHistory([new AlbumRemoval(BEACH, ['a'], false)]))
      expect(session.changingAlbums).toEqual(new Map())
    })

    it('still names the album under a photo that Immich refused', async () => {
      const refusals = [{ reason: 'no_permission', count: 1 }]
      fake.removeFromAlbum.mockResolvedValue(anAlbumChangeOutcome({ changedIds: ['a'], refusals }))

      await session.removeFromAlbum(['a', 'b'], BEACH)

      expect(session.otherAlbums).toEqual({ a: [PRINTS], b: [BEACH] })
    })

    it.each([
      [
        'refuses the whole request',
        () => Promise.resolve(anAlbumChangeOutcome({ failure: 'Immich said no' })),
        'Immich refused to take 2 photos out of "Beach". Immich said no',
      ],
      [
        'does not answer',
        () => Promise.reject(new Error('Could not reach Immich')),
        'The photos could not be taken out of "Beach". Could not reach Immich',
      ],
    ])(
      'says why, changes nothing and frees the album when Immich %s',
      async (_, answerFn, text) => {
        fake.removeFromAlbum.mockImplementation(answerFn)

        const removedIds = await session.removeFromAlbum(['a', 'b'], BEACH)

        expect(removedIds).toEqual([])
        expect(session.otherAlbums).toEqual({ a: [BEACH, PRINTS], b: [BEACH] })
        expect(session.changingAlbums).toEqual(new Map())
        expect(session.history).toEqual(new UndoHistory())
        expect(session.message).toBe(text)
      },
    )

    it('drops the album, and has nothing to undo, when every photo had left already', async () => {
      fake.removeFromAlbum.mockResolvedValue(anAlbumChangeOutcome({ unchangedIds: ['a', 'b'] }))

      await session.removeFromAlbum(['a', 'b'], BEACH)

      expect(session.otherAlbums).toEqual({ a: [PRINTS], b: [] })
      expect(session.history).toEqual(new UndoHistory())
    })

    it('sends nothing when there is no photo', async () => {
      await session.removeFromAlbum([], BEACH)

      expect(fake.removeFromAlbum).not.toHaveBeenCalled()
    })

    describe('from the open album', () => {
      it('moves photos meanwhile, then drops them and their marks from the grid', async () => {
        const removing = Promise.withResolvers<AlbumChangeOutcome>()
        fake.removeFromAlbum.mockReturnValue(removing.promise)

        const removed = session.removeFromAlbum(['a'], HOLIDAY)
        expect(session.isMoving).toBe(true)
        expect(getPhotoIds()).toEqual(['a', 'b', 'c'])
        removing.resolve(anAlbumChangeOutcome({ changedIds: ['a'] }))
        await removed

        expect(session.isMoving).toBe(false)
        expect(getPhotoIds()).toEqual(['b', 'c'])
        expect(session.state.album.culledIds).toEqual(new Set())
        expect(session.state.album.pickedIds).toEqual(new Set(['c']))
        expect(session.history).toEqual(new UndoHistory([new AlbumRemoval(HOLIDAY, ['a'], true)]))
      })

      it('sends nothing while marks are being saved', async () => {
        fake.setMark.mockReturnValue(new Promise(() => {}))
        void session.toggleMark('b', 'picked')

        await session.removeFromAlbum(['a'], HOLIDAY)

        expect(fake.removeFromAlbum).not.toHaveBeenCalled()
      })
    })
  })
})
