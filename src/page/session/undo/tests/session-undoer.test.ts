import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { AlbumChangeOutcome } from '../../../../wire/models/album-adds/album-change-outcome'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { UndoHistory } from '../undo-history'

const BEACH = { id: 'album-2', name: 'Beach' }
const CHANGED_B: AlbumChangeOutcome = {
  albumId: BEACH.id,
  changedIds: ['b'],
  unchangedIds: [],
  refusals: [],
  failure: null,
}

describe('SessionUndoer', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const { signal } = new AbortController()
  const keepSession = (changed: CullSession) => {
    session = changed
  }

  const describeLastStep = () => {
    const step = session.history.findLast(session.state.album)
    return step && UndoHistory.describe(step)
  }

  const answerRequests = () => {
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds: ['a'],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    fake.readOtherAlbums.mockResolvedValue({ b: [BEACH] })
    fake.applyMarks.mockResolvedValue({
      trashedIds: ['a'],
      archivedIds: [],
      keptIds: [],
      failure: null,
    })
    fake.removeFromAlbum.mockResolvedValue(CHANGED_B)
  }

  beforeEach(async () => {
    fake = aPageApi()
    answerRequests()
    await CullSessionFactory.open(fake.api, 'album-1', keepSession, signal)
    await session.trashCulled(['a'])
  })

  describe('undo, when the last step is a removal', () => {
    beforeEach(() => session.removeFromAlbum(['b'], BEACH).then(() => undefined))

    it('puts its photos back in its album once, however often it is pressed', async () => {
      const returning = Promise.withResolvers<AlbumChangeOutcome>()
      fake.putBackInAlbum.mockReturnValue(returning.promise)

      const undone = session.undo()
      await session.undo()
      returning.resolve(CHANGED_B)
      await undone

      expect(fake.putBackInAlbum.mock.calls).toEqual([[BEACH.id, ['b']]])
      expect(fake.undo).not.toHaveBeenCalled()
    })

    it('leaves the step before it to undo when Immich refuses to put them back', async () => {
      const failure = 'Immich said no'
      fake.putBackInAlbum.mockResolvedValue({ ...CHANGED_B, changedIds: [], failure })

      await session.undo()

      expect(describeLastStep()).toBe('delete of 1')
    })
  })

  it('undoes a delete once, however often it is pressed', async () => {
    const undoing = Promise.withResolvers<void>()
    fake.undo.mockReturnValue(undoing.promise)

    const undone = session.undo()
    await session.undo()
    undoing.resolve()
    await undone

    expect(fake.undo).toHaveBeenCalledOnce()
  })

  it('still has a removal to undo that was answered while a delete was being undone', async () => {
    const undoing = Promise.withResolvers<void>()
    fake.undo.mockReturnValue(undoing.promise)

    const undone = session.undo()
    await session.removeFromAlbum(['b'], BEACH)
    undoing.resolve()
    await undone

    expect(describeLastStep()).toBe('removal of 1')
  })
})
