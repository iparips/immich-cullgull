import { describe, expect, it } from 'vitest'
import { AlbumRemoval } from '../../albums/album-removal'
import { CropStep } from '../../crops/crop-step'
import { CullStep } from '../../moves/cull-step'
import { PhotoMove } from '../../moves/photo-move'
import { UndoHistory } from '../undo-history'

const BEACH = { id: 'album-2', name: 'Beach' }
const PRINTS = { id: 'album-3', name: 'Prints' }

const aCull = (photoId: string) => new CullStep([{ photoId, markBefore: 'none' }])
const aDelete = (photoId: string) => new PhotoMove([photoId], [], [])

const FRAME = { centreX: 5, centreY: 5, width: 3, height: 2, tilt: 0 }

describe('UndoHistory', () => {
  describe('dropFrom', () => {
    it('leaves out the move and the cull after it, and keeps a removal made since', () => {
      const move = aDelete('b')
      const before = [aDelete('a'), aCull('b')]
      const removal = new AlbumRemoval(BEACH, ['c'], false)

      const history = new UndoHistory([...before, move, aCull('c'), removal]).dropFrom(move)

      expect(history).toEqual(new UndoHistory([...before, removal]))
    })
  })

  describe('dropFrom, for a crop', () => {
    it('leaves out the crop, and keeps a removal made since', () => {
      const crop = new CropStep('a', { kind: 'edit', edits: [] }, FRAME)
      const removal = new AlbumRemoval(BEACH, ['c'], false)

      const history = new UndoHistory([aDelete('b'), crop, removal]).dropFrom(crop)

      expect(history).toEqual(new UndoHistory([aDelete('b'), removal]))
    })
  })

  describe('renew', () => {
    it('puts the crop last, and takes its photo out of the removals since', () => {
      const crop = new CropStep('z', { kind: 'edit', edits: [] }, FRAME)
      const renewed = new CropStep('z', { kind: 'edit', edits: [] }, { ...FRAME, tilt: 1 })
      const removals = [['z'], ['c', 'z']].map((ids) => new AlbumRemoval(BEACH, ids, false))
      const history = new UndoHistory([aDelete('a'), crop, aDelete('b'), ...removals])

      expect(history.renew(crop, renewed)).toEqual(
        new UndoHistory([
          aDelete('a'),
          aDelete('b'),
          new AlbumRemoval(BEACH, ['c'], false),
          renewed,
        ]),
      )
    })
  })

  describe('dropRemoved', () => {
    const first = new AlbumRemoval(BEACH, ['a', 'b'], false)
    const prints = new AlbumRemoval(PRINTS, ['a'], false)
    const move = aDelete('x')
    const second = new AlbumRemoval(BEACH, ['c', 'd'], false)
    const history = new UndoHistory([first, prints, move, second])

    it('drops a removal left with no photo, and keeps the other steps in order', () => {
      expect(history.dropRemoved(BEACH.id, ['a', 'b'])).toEqual(
        new UndoHistory([prints, move, second]),
      )
    })

    it('takes the photos out of every removal from the album, and from no other', () => {
      expect(history.dropRemoved(BEACH.id, ['a', 'c'])).toEqual(
        new UndoHistory([
          new AlbumRemoval(BEACH, ['b'], false),
          prints,
          move,
          new AlbumRemoval(BEACH, ['d'], false),
        ]),
      )
    })
  })
})
