// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { TagChange } from '../../../../shared/immich/models/tag-change'
import { BadRequest } from '../../../../shared/server'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { GroupChange } from '../../../groups/models/group-change'
import { ImportAfterChange } from '../../../groups/models/import-after-change'
import { PostingRefusal } from '../../../models/posting-refusal'
import { aPostsView } from '../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { GroupingController } from '../grouping-controller'
import { PostingRouter } from '../posting-router'

describe('GroupingController', () => {
  const view = aPostsView({ readAt: '2027-01-01T10:00:00.000Z' })
  const made = new GroupChange(12, new ImportAfterChange(new TagChange(['a', 'b'], []), null, true))
  const name = { title: 'Trams', slug: '2026-12/trams' }
  let fake: ReturnType<typeof aFakePostServices>
  const post = async (path: string, body: object) => {
    const answer = await new PostingRouter(new GroupingController(fake.services).routes).handle(
      new Request(`http://posts.test${path}`, { method: 'POST', body: JSON.stringify(body) }),
    )
    return answer as Response
  }
  const makeGroup = () => post('/api/posts', { ...name, assetIds: ['a', 'b'] })

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
    fake.groupChanger.makeGroup.mockResolvedValue(made)
  })

  describe('POST /api/posts', () => {
    it('makes the group, and answers with the view, the post and the changed photos', async () => {
      const response = await makeGroup()

      expect(fake.groupChanger.makeGroup).toHaveBeenCalledWith(name, ['a', 'b'])
      expect(await response.json()).toEqual({
        view,
        postId: 12,
        changedIds: ['a', 'b'],
        problem: null,
      })
    })

    it.each([
      { slug: '2026-12/trams', assetIds: ['a'] },
      { title: 'Trams', assetIds: ['a'] },
      name,
      { ...name, assetIds: [] },
    ])('throws BadRequest when the body is %j', async (body) => {
      await expect(post('/api/posts', body)).rejects.toThrow(BadRequest)
    })

    it('passes on the refusal of the change', async () => {
      fake.groupChanger.makeGroup.mockRejectedValue(PostingRefusal.notHere())

      await expect(makeGroup()).rejects.toThrow(PostingRefusal.notHere())
    })

    it('logs the action, the post and both counts', async () => {
      await makeGroup()

      expect(fake.logger.info.mock.calls).toEqual([
        ['Tags changed: make, post 12, 2 photos, 0 refused'],
      ])
      expect(fake.logger.warn).not.toHaveBeenCalled()
    })

    it('names the file of a photo that Immich refused', async () => {
      const refusals = [{ photoId: 'b', reason: 'no_permission' }]
      const outcome = new ImportAfterChange(new TagChange(['a'], refusals), null, true)
      fake.groupChanger.makeGroup.mockResolvedValue(new GroupChange(12, outcome))
      fake.albumPhotos.findPhoto.mockReturnValue(aPhoto({ fileName: 'b.jpg' }))

      const response = await makeGroup()

      expect(fake.albumPhotos.findPhoto).toHaveBeenCalledWith('b')
      expect(await response.json()).toMatchObject({
        problem: 'Immich refused 1 photo: b.jpg. They may belong to another user.',
      })
    })

    it('answers 200 with the problem, and warns with the status, when Immich failed', async () => {
      const failure = new ImmichError('Immich answered 500', 500)
      const outcome = new ImportAfterChange(new TagChange([], []), failure, true)
      fake.groupChanger.makeGroup.mockResolvedValue(new GroupChange(12, outcome))

      const response = await makeGroup()

      expect(fake.logger.warn.mock.calls).toEqual([['Tags not changed: post 12, status 500']])
      expect(fake.logger.info).not.toHaveBeenCalled()
      expect(fake.drafter.draftMade).not.toHaveBeenCalled()
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({
        changedIds: [],
        problem: 'Immich answered 500. Some photos may have changed all the same.',
      })
    })

    it('drafts for the group before the view is read', async () => {
      await makeGroup()

      expect(fake.drafter.draftMade).toHaveBeenCalledWith(12)
      expect(fake.drafter.draftMade).toHaveBeenCalledBefore(fake.viewReader.read)
    })

    it('warns when the album was not read', async () => {
      const outcome = new ImportAfterChange(new TagChange(['a'], []), null, false)
      fake.groupChanger.makeGroup.mockResolvedValue(new GroupChange(12, outcome))

      await makeGroup()

      expect(fake.logger.warn.mock.calls).toEqual([['Album not read after a change: post 12']])
    })
  })

  describe('POST .../photos', () => {
    it('drafts for the photos that were added before the view is read', async () => {
      const outcome = new ImportAfterChange(new TagChange(['a'], []), null, true)
      fake.groupChanger.addPhotos.mockResolvedValue(new GroupChange(12, outcome))

      await post('/api/posts/12/photos', { assetIds: ['a', 'b'] })

      expect(fake.drafter.draftAdded).toHaveBeenCalledWith(12, ['a'])
      expect(fake.drafter.draftAdded).toHaveBeenCalledBefore(fake.viewReader.read)
    })

    it('drafts nothing when Immich failed', async () => {
      const failure = new ImmichError('Immich answered 500', 500)
      const outcome = new ImportAfterChange(new TagChange([], []), failure, true)
      fake.groupChanger.addPhotos.mockResolvedValue(new GroupChange(12, outcome))

      await post('/api/posts/12/photos', { assetIds: ['a'] })

      expect(fake.drafter.draftAdded).not.toHaveBeenCalled()
    })
  })

  it.each([
    ['photos', 'addPhotos', 'add'],
    ['undo', 'undoGrouping', 'undo'],
    ['take-out', 'takeOut', 'take out'],
  ] as const)('changes the photos from POST .../%s with %s, logged as %s', async (...row) => {
    const [path, method, action] = row
    fake.groupChanger[method].mockResolvedValue(made)

    const response = await post(`/api/posts/12/${path}`, { assetIds: ['a', 'b'] })

    expect(fake.groupChanger[method]).toHaveBeenCalledWith(12, ['a', 'b'])
    expect(fake.logger.info).toHaveBeenCalledWith(
      `Tags changed: ${action}, post 12, 2 photos, 0 refused`,
    )
    expect(await response.json()).toMatchObject({ postId: 12, changedIds: ['a', 'b'] })
  })
})
