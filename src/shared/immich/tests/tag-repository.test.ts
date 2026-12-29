// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { TagRepository } from '../tag-repository'
import { aFakeSearcher, aFakeSender } from '../../testUtils/fake-immich'

const pickTag = { id: 'tag-1', value: 'pick' }
const tagged = { id: 'photo-1', success: true }
const alsoTagged = { id: 'photo-2', success: true }
const noPermission = [tagged, { id: 'photo-2', success: false, error: 'no_permission' }]

describe('TagRepository', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let repository: TagRepository

  beforeEach(() => {
    const fakeSender = aFakeSender()
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [aPhoto({ id: 'photo-1' })])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    repository = new TagRepository(fakeSender.sender, fakeSearcher.searcher, 'pick')
  })

  describe('readTaggedIds', () => {
    it('returns no photos and creates no tag when the tag does not exist', async () => {
      sendJson.mockResolvedValue([])

      const taggedIds = await repository.readTaggedIds('album-1')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/tags']])
      expect(taggedIds).toEqual([])
    })

    it('returns no photos when only a nested tag of that name exists', async () => {
      sendJson.mockResolvedValue([{ id: 'tag-2', name: 'pick', value: 'x/pick' }])

      expect(await repository.readTaggedIds('album-1')).toEqual([])
    })

    it("returns the album's photos with the tag when it exists", async () => {
      sendJson.mockResolvedValue([pickTag])

      const taggedIds = await repository.readTaggedIds('album-1')

      expect(findPhotos).toHaveBeenCalledWith({
        albumIds: { any: ['album-1'] },
        visibility: { eq: 'timeline' },
        tagIds: { any: ['tag-1'] },
      })
      expect(taggedIds).toEqual(['photo-1'])
    })
  })

  describe('tag', () => {
    const answerTo = (answer: object[]) =>
      sendJson.mockResolvedValueOnce([pickTag]).mockResolvedValueOnce(answer)

    it('tags every photo in one call, with the tag ID just returned, when none is tagged yet', async () => {
      answerTo([tagged, alsoTagged])

      await repository.tag(['photo-1', 'photo-2'])

      expect(sendJson.mock.calls).toEqual([
        ['PUT', '/api/tags', { tags: ['pick'] }],
        ['PUT', '/api/tags/tag-1/assets', { ids: ['photo-1', 'photo-2'] }],
      ])
    })

    it('succeeds when the first photo is already tagged', async () => {
      answerTo([{ id: 'photo-1', success: false, error: 'duplicate' }, alsoTagged])

      await expect(repository.tag(['photo-1', 'photo-2'])).resolves.toBeUndefined()
    })

    it('throws ImmichError when Immich reports no permission for the second photo', async () => {
      answerTo(noPermission)

      await expect(repository.tag(['photo-1', 'photo-2'])).rejects.toThrow(
        'Immich could not change the tag "pick": no_permission',
      )
    })
  })

  describe('untag', () => {
    const answerTo = (answer: object[]) =>
      sendJson.mockResolvedValueOnce([pickTag]).mockResolvedValueOnce(answer)

    it('removes the tag from every photo in one call when they are tagged', async () => {
      answerTo([tagged, alsoTagged])

      await repository.untag(['photo-1', 'photo-2'])

      expect(sendJson).toHaveBeenLastCalledWith('DELETE', '/api/tags/tag-1/assets', {
        ids: ['photo-1', 'photo-2'],
      })
    })

    it('succeeds when the first photo is not tagged', async () => {
      answerTo([{ id: 'photo-1', success: false, error: 'not_found' }, alsoTagged])

      await expect(repository.untag(['photo-1', 'photo-2'])).resolves.toBeUndefined()
    })

    it('sends no delete when the tag does not exist', async () => {
      sendJson.mockResolvedValue([])

      await repository.untag(['photo-1', 'photo-2'])

      expect(sendJson.mock.calls).toEqual([['GET', '/api/tags']])
    })

    it('throws ImmichError when Immich reports no permission for the second photo', async () => {
      answerTo(noPermission)

      await expect(repository.untag(['photo-1', 'photo-2'])).rejects.toThrow(
        'Immich could not change the tag "pick": no_permission',
      )
    })
  })
})
