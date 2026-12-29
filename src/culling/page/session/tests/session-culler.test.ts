import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { CullSession } from '../cull-session'
import { CullSessionFactory } from '../cull-session-factory'
import { UndoHistory } from '../undo/undo-history'

describe('Undoing culls', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const { signal } = new AbortController()
  const keepSession = (changed: CullSession) => {
    session = changed
  }

  const getMarks = () => ['a', 'b', 'c'].map((id) => session.state.album.getMark(id))
  const getUndoLabel = () => {
    const step = session.history.findLast(session.state.album)
    return step && UndoHistory.describe(step)
  }

  beforeEach(async () => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({})
    fake.setMark.mockResolvedValue()
    fake.undo.mockResolvedValue()
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b', 'c'].map((id) => aPhoto({ id })),
      ...{ pickedIds: ['a'], culledIds: ['c'], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })
    await CullSessionFactory.open(fake.api, 'album-1', keepSession, signal)
  })

  it('takes back a cull of several in one step, each to the mark it had', async () => {
    await session.cull(['a', 'b', 'c'])
    expect(getMarks()).toEqual(['culled', 'culled', 'culled'])
    expect(getUndoLabel()).toBe('cull of 2')

    await session.undo()

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
    expect(getUndoLabel()).toBeNull()
  })

  it('takes back a cull made with toggleMark', async () => {
    await session.toggleMark('b', 'culled')

    await session.undo()

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
  })

  it('takes back an archive, then the cull before it', async () => {
    fake.archive.mockResolvedValue({
      ...{ trashedIds: [], archivedIds: ['c'], keptIds: [], failure: null },
    })
    await session.cull(['b'])
    await session.archivePhotos(['c'])
    const { photos } = session.state.album
    fake.readAlbum.mockResolvedValue({
      photos: [...photos, aPhoto({ id: 'c' })],
      ...{ pickedIds: ['a'], culledIds: ['b', 'c'], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })

    expect(getUndoLabel()).toBe('archive of 1')
    await session.undo()
    expect(getUndoLabel()).toBe('cull of 1')
    await session.undo()

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
  })

  it('passes over a cull taken off since', async () => {
    await session.cull(['a'])
    await session.cull(['b'])
    await session.toggleMark('b', 'culled')

    await session.undo()

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
  })

  it('takes back a cull that is still being saved', async () => {
    const culling = session.cull(['b'])

    await Promise.all([session.undo(), culling])

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
    expect(fake.setMark.mock.calls).toEqual([
      ['b', 'culled'],
      ['b', 'none'],
    ])
  })

  it('can be tried again when Immich refuses', async () => {
    await session.cull(['b'])
    fake.setMark.mockRejectedValueOnce(new Error('Immich said no'))

    await session.undo()

    expect(getMarks()).toEqual(['picked', 'culled', 'culled'])
    expect(getUndoLabel()).toBe('cull of 1')
  })

  it('offers nothing to undo for a cull made while photos move', async () => {
    const moving = Promise.withResolvers<never>()
    fake.archive.mockReturnValue(moving.promise)
    void session.archivePhotos(['c'])

    await session.cull(['b'])

    expect(getMarks()).toEqual(['picked', 'none', 'culled'])
    expect(getUndoLabel()).toBeNull()
  })
})
