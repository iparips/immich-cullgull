// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { PickRepository } from '../pick-repository'
import { aFakeSearcher, aFakeSender } from './fakes'

const pickTag = { id: 'tag-1', value: 'pick' }
const noPermission = [{ id: 'photo-1', success: false, error: 'no_permission' }]

describe('PickRepository', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let repository: PickRepository

  beforeEach(() => {
    const fakeSender = aFakeSender()
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [aPhoto({ id: 'photo-1' })])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    repository = new PickRepository(fakeSender.sender, fakeSearcher.searcher)
  })

  describe('readPickedIds', () => {
    it('returns no picks and creates no tag when no pick tag exists', async () => {
      sendJson.mockResolvedValue([])

      const pickedIds = await repository.readPickedIds('album-1')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/tags']])
      expect(pickedIds).toEqual([])
    })

    it('returns no picks when only a nested tag of that name exists', async () => {
      sendJson.mockResolvedValue([{ id: 'tag-2', name: 'pick', value: 'x/pick' }])

      expect(await repository.readPickedIds('album-1')).toEqual([])
    })

    it("returns the album's photos with the tag when it exists", async () => {
      sendJson.mockResolvedValue([pickTag])

      const pickedIds = await repository.readPickedIds('album-1')

      expect(findPhotos).toHaveBeenCalledWith({
        albumIds: { any: ['album-1'] },
        tagIds: { any: ['tag-1'] },
      })
      expect(pickedIds).toEqual(['photo-1'])
    })
  })

  describe('pick', () => {
    const answerTo = (answer: object[]) =>
      sendJson.mockResolvedValueOnce([pickTag]).mockResolvedValueOnce(answer)

    it('tags the photo with the ID just returned when it is not yet picked', async () => {
      answerTo([{ id: 'photo-1', success: true }])

      await repository.pick('photo-1')

      expect(sendJson.mock.calls).toEqual([
        ['PUT', '/api/tags', { tags: ['pick'] }],
        ['PUT', '/api/tags/tag-1/assets', { ids: ['photo-1'] }],
      ])
    })

    it('succeeds when the photo is already picked', async () => {
      answerTo([{ id: 'photo-1', success: false, error: 'duplicate' }])

      await expect(repository.pick('photo-1')).resolves.toBeUndefined()
    })

    it('throws ImmichError when Immich reports no permission for the photo', async () => {
      answerTo(noPermission)

      await expect(repository.pick('photo-1')).rejects.toThrow(
        'Immich could not change the pick: no_permission',
      )
    })
  })

  describe('unpick', () => {
    const answerTo = (answer: object[]) =>
      sendJson.mockResolvedValueOnce([pickTag]).mockResolvedValueOnce(answer)

    it('removes the tag when the photo is picked', async () => {
      answerTo([{ id: 'photo-1', success: true }])

      await repository.unpick('photo-1')

      expect(sendJson).toHaveBeenLastCalledWith('DELETE', '/api/tags/tag-1/assets', {
        ids: ['photo-1'],
      })
    })

    it('succeeds when the photo is not picked', async () => {
      answerTo([{ id: 'photo-1', success: false, error: 'not_found' }])

      await expect(repository.unpick('photo-1')).resolves.toBeUndefined()
    })

    it('sends no delete when no pick tag exists', async () => {
      sendJson.mockResolvedValue([])

      await repository.unpick('photo-1')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/tags']])
    })

    it('throws ImmichError when Immich reports no permission for the photo', async () => {
      answerTo(noPermission)

      await expect(repository.unpick('photo-1')).rejects.toThrow(
        'Immich could not change the pick: no_permission',
      )
    })
  })
})
