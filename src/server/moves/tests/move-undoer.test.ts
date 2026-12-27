// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { UndoRequest } from '../../../wire/models/move-requests'
import { aFakeImmich } from '../../tests/fakes'
import { MoveUndoer } from '../move-undoer'
import { PhotoArchiver } from '../photo-archiver'
import { PhotoTrasher } from '../photo-trasher'

describe('MoveUndoer', () => {
  const bothMoved: UndoRequest = {
    trashedIds: ['trashed'],
    archivedIds: ['culled', 'marked', 'picked'],
    culledIds: ['culled'],
    toArchiveIds: ['marked'],
  }
  let immich: ReturnType<typeof aFakeImmich>
  let moveUndoer: MoveUndoer

  beforeEach(() => {
    immich = aFakeImmich()
    moveUndoer = new MoveUndoer(
      new PhotoTrasher(immich.assetTrasher, immich.albumReader),
      immich.markRepository,
      new PhotoArchiver(immich.archiveRepository, immich.markRepository),
    )
  })

  describe('undo', () => {
    it('restores the trashed, puts the marks back, then unarchives', async () => {
      await moveUndoer.undo(bothMoved)

      expect(immich.restore.mock.calls).toEqual([[['trashed']]])
      expect(immich.restoreMark.mock.calls).toEqual([
        [['culled'], 'culled'],
        [['marked'], 'to-archive'],
      ])
      expect(immich.unarchive.mock.calls).toEqual([[['culled', 'marked', 'picked']]])
      const order = [immich.restore, immich.restoreMark, immich.unarchive].flatMap(
        ({ mock }) => mock.invocationCallOrder,
      )
      expect(order).toEqual(order.toSorted((a, b) => a - b))
    })

    it('adds no mark and unarchives nothing when restoring fails', async () => {
      immich.restore.mockRejectedValue(new Error('Immich said no'))

      await expect(moveUndoer.undo(bothMoved)).rejects.toThrow('Immich said no')
      expect(immich.restoreMark).not.toHaveBeenCalled()
      expect(immich.unarchive).not.toHaveBeenCalled()
    })

    it('unarchives nothing when adding a mark fails', async () => {
      immich.restoreMark.mockRejectedValue(new Error('Immich said no'))

      await expect(moveUndoer.undo(bothMoved)).rejects.toThrow('Immich said no')
      expect(immich.unarchive).not.toHaveBeenCalled()
    })

    it('adds no mark and unarchives nothing when photos were only trashed', async () => {
      await moveUndoer.undo({ ...bothMoved, archivedIds: [], culledIds: [], toArchiveIds: [] })

      expect(immich.restoreMark).not.toHaveBeenCalled()
      expect(immich.unarchive).not.toHaveBeenCalled()
    })
  })
})
