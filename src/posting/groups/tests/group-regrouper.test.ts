// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { TagChange } from '../../../shared/immich/models/tag-change'
import { DeliveryRepository } from '../../deliveries'
import type { GroupTagger } from '../../immich'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { publishPost } from '../../testUtils/publish-post'
import { GroupRegrouper } from '../group-regrouper'
import { PostRepository } from '../post-repository'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'
const HILLS = 'cullgull/2026-12/hills'

/** The group of trams has a and b, and was published with a alone. The group of boats has c. */
describe('GroupRegrouper', () => {
  const tag = vi.fn<GroupTagger['tag']>()
  const untagWithTagsBelow = vi.fn<GroupTagger['untagWithTagsBelow']>()
  let regrouper: GroupRegrouper

  beforeEach(() => {
    vi.resetAllMocks()
    const database = openTestDatabase()
    const posts = new PostRepository(database)
    const deliveries = new DeliveryRepository(database, Date.now)
    const find = (...ids: string[]) => ids.map((assetId) => aFoundPhoto({ assetId }))
    posts.saveFound([
      aFoundGroup({ tagName: TRAMS, photos: find('a', 'b') }),
      aFoundGroup({ tagName: BOATS, photos: find('c') }),
    ])
    const trams = posts.listPosts().find(({ tagName }) => tagName === TRAMS)
    publishPost(deliveries, trams?.id ?? 0, ['a'])
    regrouper = new GroupRegrouper(
      { tag, untagWithTagsBelow } as unknown as GroupTagger,
      posts,
      deliveries,
    )
    tag.mockResolvedValue(new TagChange(['a', 'b'], []))
    untagWithTagsBelow.mockResolvedValue(new TagChange(['b'], []))
  })

  it('takes the old tag off the photo its post did not hold, once the new one is on', async () => {
    const change = await regrouper.regroup(HILLS, ['a', 'b'])

    expect(tag).toHaveBeenCalledExactlyOnceWith(HILLS, ['a', 'b'])
    expect(untagWithTagsBelow).toHaveBeenCalledExactlyOnceWith(TRAMS, ['b'])
    expect(tag.mock.invocationCallOrder[0]).toBeLessThan(
      untagWithTagsBelow.mock.invocationCallOrder[0],
    )
    expect(change).toEqual({ changedIds: ['a', 'b'], refusals: [] })
  })

  it('leaves the tag of a group not published', async () => {
    await regrouper.regroup(HILLS, ['c'])

    expect(untagWithTagsBelow).not.toHaveBeenCalled()
  })

  it('leaves the old tag on a photo that was refused the new one', async () => {
    const refusals = [{ photoId: 'b', reason: 'no_permission' }]
    tag.mockResolvedValue(new TagChange([], refusals))

    const change = await regrouper.regroup(HILLS, ['b'])

    expect(untagWithTagsBelow).not.toHaveBeenCalled()
    expect(change).toEqual({ changedIds: [], refusals })
  })

  it('passes on what Immich refused when the old tag was taken off', async () => {
    const refusals = [{ photoId: 'b', reason: 'no_permission' }]
    untagWithTagsBelow.mockResolvedValue(new TagChange([], refusals))

    expect(await regrouper.regroup(HILLS, ['b'])).toEqual({ changedIds: ['a', 'b'], refusals })
  })

  it('throws when the old tag cannot be taken off', async () => {
    const failure = new ImmichError('Immich answered 403', 403)
    untagWithTagsBelow.mockRejectedValue(failure)

    await expect(regrouper.regroup(HILLS, ['b'])).rejects.toBe(failure)

    expect(tag).toHaveBeenCalledOnce()
  })
})
