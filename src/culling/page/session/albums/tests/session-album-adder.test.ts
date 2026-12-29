import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { AlbumAddOutcome } from '../../../../wire/models/album-adds/album-add-outcome'
import type { MoveOutcome } from '../../../../wire/models/move-outcome'
import type { OtherAlbumsByPhoto } from '../../../../wire/models/other-albums'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { UndoHistory } from '../../undo/undo-history'
import { AlbumRemoval } from '../album-removal'

const BEACH = { id: 'album-2', name: 'Beach' }
const PRINTS = { id: 'album-3', name: 'Prints' }

const anOutcome = (inAlbumIds: string[]): AlbumAddOutcome => ({
  albumId: BEACH.id,
  inAlbumIds,
  addedCount: inAlbumIds.length,
  alreadyInCount: 0,
  refusals: [],
  rememberFailure: null,
})

describe('SessionAlbumAdder', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const { signal } = new AbortController()
  const keepSession = (changed: CullSession) => {
    session = changed
  }

  const openAlbum = () => CullSessionFactory.open(fake.api, 'album-1', keepSession, signal)

  /** Opens the album with its other albums still being read. Returns the function that ends the reading. */
  const openWhileReadingAlbums = async () => {
    const reading = Promise.withResolvers<OtherAlbumsByPhoto>()
    fake.readOtherAlbums.mockReturnValue(reading.promise)
    const opening = openAlbum()
    await expect.poll(() => fake.readOtherAlbums.mock.calls.length).toBe(1)
    return async (otherAlbums: OtherAlbumsByPhoto) => {
      reading.resolve(otherAlbums)
      await opening
    }
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds: ['b'],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    fake.readOtherAlbums.mockResolvedValue({ a: [PRINTS] })
  })

  describe('addToAlbum', () => {
    it('names the album under each photo in it, and changes nothing else', async () => {
      await openAlbum()
      const { state } = session
      fake.addToAlbum.mockResolvedValue(anOutcome(['a']))

      await session.addToAlbum(['a', 'b'], BEACH)

      expect(fake.addToAlbum.mock.calls).toEqual([['album-2', ['a', 'b']]])
      expect(session.otherAlbums).toEqual({ a: [PRINTS, BEACH] })
      expect(session.state).toBe(state)
    })

    it('reports the count in place of an older message', async () => {
      await openAlbum()
      fake.addToAlbum.mockResolvedValue(anOutcome(['a']))
      await session.addToAlbum(['a'], { id: 'album-4', name: 'Recipes' })

      await session.addToAlbum(['a'], BEACH)

      expect(session.message).toBe('1 photo added to "Beach".')
    })

    it('shows the name with the others once they arrive, when they are still being read', async () => {
      const finishReading = await openWhileReadingAlbums()
      fake.addToAlbum.mockResolvedValue(anOutcome(['a']))

      await session.addToAlbum(['a'], BEACH)
      expect(session.otherAlbums).toBeNull()

      await finishReading({ a: [PRINTS] })
      expect(session.otherAlbums).toEqual({ a: [PRINTS, BEACH] })
    })

    it('leaves the other albums null when they could not be read', async () => {
      fake.readOtherAlbums.mockRejectedValue(new Error('Immich said no'))
      await openAlbum()
      fake.addToAlbum.mockResolvedValue(anOutcome(['a']))

      await session.addToAlbum(['a'], BEACH)

      expect(session.otherAlbums).toBeNull()
    })

    it('gives the reason and changes no card when the server refuses', async () => {
      await openAlbum()
      fake.addToAlbum.mockRejectedValue(new Error('The API key lacks albumAsset.create.'))

      await session.addToAlbum(['a'], BEACH)

      expect(session.message).toBe(
        'The photos were not added to "Beach". The API key lacks albumAsset.create.',
      )
      expect(session.otherAlbums).toEqual({ a: [PRINTS] })
    })

    it("adds while photos are being moved, and keeps the move's message", async () => {
      await openAlbum()
      const adding = Promise.withResolvers<AlbumAddOutcome>()
      fake.addToAlbum.mockReturnValue(adding.promise)
      fake.applyMarks.mockResolvedValue({
        trashedIds: ['b'],
        archivedIds: [],
        keptIds: [],
        failure: null,
      })

      const moved = session.trashCulled(['b'])
      expect(session.isMoving).toBe(true)
      const added = session.addToAlbum(['a'], BEACH)
      await moved
      adding.resolve(anOutcome(['a']))
      await added

      expect(session.message).toBe(`1 photo moved to Immich's trash. 1 photo added to "Beach".`)
    })
  })

  it('takes the photos now in the album off an earlier removal, with addToAlbum', async () => {
    await openAlbum()
    const removed = { albumId: BEACH.id, unchangedIds: [], refusals: [], failure: null }
    fake.removeFromAlbum.mockResolvedValue({ ...removed, changedIds: ['a', 'b'] })
    await session.removeFromAlbum(['a', 'b'], BEACH)
    fake.addToAlbum.mockResolvedValue(anOutcome(['a']))

    await session.addToAlbum(['a'], BEACH)

    expect(session.history).toEqual(new UndoHistory([new AlbumRemoval(BEACH, ['b'], false)]))
  })

  describe('addToAlbum, while an add to the same album is under way', () => {
    it.each([
      ['an answer', () => Promise.resolve(anOutcome(['a']))],
      ['an error', () => Promise.reject(new Error('Immich said no'))],
    ])('sends nothing more, and frees the album after %s', async (_, answerFn) => {
      await openAlbum()
      const adding = Promise.withResolvers<AlbumAddOutcome>()
      fake.addToAlbum.mockReturnValue(adding.promise)

      const added = session.addToAlbum(['a'], BEACH)
      expect(session.changingAlbums).toEqual(new Map([[BEACH.id, 'adding']]))
      await session.addToAlbum(['b'], BEACH)
      adding.resolve(answerFn())
      await added

      expect(fake.addToAlbum).toHaveBeenCalledOnce()
      expect(session.changingAlbums).toEqual(new Map())
    })
  })

  describe('when a move that began before the add ends after it', () => {
    const TRASHED_B = { trashedIds: ['b'], archivedIds: [], keptIds: [], failure: null }

    /** Adds photo a while the move runs, then lets the move end. */
    const addDuring = async (moveFn: () => Promise<unknown>, endMoveFn: () => void) => {
      fake.addToAlbum.mockResolvedValue(anOutcome(['a']))
      const moved = moveFn()
      await session.addToAlbum(['a'], BEACH)
      endMoveFn()
      await moved
    }

    it.each([
      ['works', () => Promise.resolve(), "1 photo restored from Immich's trash."],
      [
        'fails',
        () => Promise.reject(new Error('Immich said no')),
        'The photos could not all be put back. Immich said no',
      ],
    ])('keeps the report of the add when an undo %s', async (_, answerFn, undoReport) => {
      await openAlbum()
      fake.applyMarks.mockResolvedValue(TRASHED_B)
      await session.trashCulled(['b'])
      const undoing = Promise.withResolvers<void>()
      fake.undo.mockReturnValue(undoing.promise)

      await addDuring(
        () => session.undo(),
        () => undoing.resolve(answerFn()),
      )

      expect(session.message).toBe(`1 photo added to "Beach". ${undoReport}`)
    })

    it('keeps the report of the add when deleting the rest of a group closes the group', async () => {
      await openAlbum()
      session.update((state) => state.groupByHand(['a', 'b']))
      fake.markLookedAt.mockResolvedValue()
      const trashing = Promise.withResolvers<MoveOutcome>()
      fake.applyMarks.mockReturnValue(trashing.promise)

      await addDuring(
        () => session.trashGroupUnpicked(session.state.groups[0].id),
        () => trashing.resolve(TRASHED_B),
      )

      expect(session.message).toBe(`1 photo added to "Beach". 1 photo moved to Immich's trash.`)
    })
  })

  describe('addToNewAlbum', () => {
    it('makes the album, names it under the photos and reports the count', async () => {
      await openAlbum()
      fake.addToNewAlbum.mockResolvedValue(anOutcome(['a', 'b']))

      await session.addToNewAlbum(['a', 'b'], 'Beach')

      expect(fake.addToNewAlbum.mock.calls).toEqual([['Beach', ['a', 'b']]])
      expect(session.otherAlbums).toEqual({ a: [PRINTS, BEACH], b: [BEACH] })
      expect(session.message).toBe('2 photos added to "Beach".')
    })

    it('gives the reason and changes no card when the server refuses', async () => {
      await openAlbum()
      fake.addToNewAlbum.mockRejectedValue(new Error('The API key lacks album.create.'))

      await session.addToNewAlbum(['a'], 'Beach')

      expect(session.message).toBe(
        'The album "Beach" was not made. The API key lacks album.create.',
      )
      expect(session.otherAlbums).toEqual({ a: [PRINTS] })
    })
  })
})
