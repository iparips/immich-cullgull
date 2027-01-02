// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { TagChange } from '../../../shared/immich/models/tag-change'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { DeliveryRepository } from '../../deliveries'
import type { GroupReader, GroupTagger } from '../../immich'
import { AlbumGroups } from '../../immich/models/album-groups'
import { PostingRefusal } from '../../models/posting-refusal'
import { TagPattern } from '../../rules'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { publishPost } from '../../testUtils/publish-post'
import { AlbumImporter } from '../album-importer'
import { GroupChanger } from '../group-changer'
import { GroupRegrouper } from '../group-regrouper'
import { GroupingChecker } from '../grouping-checker'
import { LoosePhotoReader } from '../loose-photo-reader'
import type { GroupStores } from '../models/group-stores'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'

/** The album holds a and b, which are loose, and c, which is in post 1, the group of trams. */
describe('GroupChanger', () => {
  const tagger = {
    tag: vi.fn<GroupTagger['tag']>(),
    untag: vi.fn<GroupTagger['untag']>(),
    untagWithTagsBelow: vi.fn<GroupTagger['untagWithTagsBelow']>(),
  }
  const reader = { readGroups: vi.fn<GroupReader['readGroups']>() }
  const change = new TagChange(['a'], [])
  const album = ['a', 'b', 'c'].map((id) => aPhoto({ id }))
  const trams = aFoundGroup({ tagName: TRAMS, photos: [aFoundPhoto({ assetId: 'c' })] })
  let stores: GroupStores
  let deliveries: DeliveryRepository
  let changer: GroupChanger

  beforeEach(async () => {
    vi.resetAllMocks()
    const database = openTestDatabase()
    stores = buildGroupStores(database)
    deliveries = new DeliveryRepository(database, Date.now)
    const { posts, albumPhotos } = stores
    const loosePhotos = new LoosePhotoReader(posts, albumPhotos, deliveries)
    const checker = new GroupingChecker(posts, loosePhotos, new TagPattern(), deliveries)
    const steps = {
      tagger: tagger as unknown as GroupTagger,
      regrouper: new GroupRegrouper(tagger as unknown as GroupTagger, posts, deliveries),
    }
    const importer = new AlbumImporter(reader as unknown as GroupReader, stores, () => 0, {
      handleImported: vi.fn(),
    })
    changer = new GroupChanger(checker, posts, steps, importer)
    reader.readGroups.mockResolvedValue(new AlbumGroups([trams], [], album))
    await importer.importAlbum({ id: 'album-1', name: 'Lisbon' })
  })

  describe('makeGroup', () => {
    it('saves the title before tagging, and returns the post with the change', async () => {
      const titles: unknown[] = []
      tagger.tag.mockImplementation(() => {
        titles.push(stores.posts.findPost(2)?.title)
        return Promise.resolve(change)
      })

      const made = await changer.makeGroup({ title: ' Boats ', slug: ' 2026-12/boats ' }, ['a'])

      expect(tagger.tag).toHaveBeenCalledWith(BOATS, ['a'])
      expect(titles).toEqual(['Boats'])
      expect(made).toEqual({
        postId: 2,
        outcome: { tagChange: change, failure: null, isAlbumRead: true },
      })
    })

    it('saves no title when it is blank', async () => {
      tagger.tag.mockResolvedValue(change)

      const { postId } = await changer.makeGroup({ title: ' ', slug: '2026-12/boats' }, ['a'])

      expect(stores.posts.findPost(postId)?.title).toBeNull()
    })

    it('neither saves nor tags when the change is refused', async () => {
      await expect(changer.makeGroup({ title: 'Boats', slug: 'boats' }, ['a'])).rejects.toThrow(
        PostingRefusal,
      )

      expect(tagger.tag).not.toHaveBeenCalled()
      expect(stores.posts.findPost(2)).toBeNull()
    })

    it('returns the failure, and lists no new group, when tagging fails', async () => {
      const failure = new ImmichError('Immich answered 403', 403)
      tagger.tag.mockRejectedValue(failure)

      const made = await changer.makeGroup({ title: 'Boats', slug: '2026-12/boats' }, ['a'])

      expect(made.outcome.failure).toBe(failure)
      expect(stores.posts.listPosts().map(({ tagName }) => tagName)).toEqual([TRAMS])
    })
  })

  it("puts the group's tag on the photos, and leaves its title, in addPhotos", async () => {
    stores.posts.savePost(TRAMS, 'Trams')
    tagger.tag.mockResolvedValue(change)

    const added = await changer.addPhotos(1, ['a', 'b'])

    expect(tagger.tag).toHaveBeenCalledWith(TRAMS, ['a', 'b'])
    expect([added.postId, added.outcome.tagChange]).toEqual([1, change])
    expect(stores.posts.findPost(1)?.title).toBe('Trams')
  })

  describe('when a photo has the tag of a published post that did not hold it', () => {
    beforeEach(() => {
      publishPost(deliveries, 1, ['a'])
      tagger.tag.mockResolvedValue(new TagChange(['c'], []))
      tagger.untagWithTagsBelow.mockResolvedValue(new TagChange(['c'], []))
    })

    it('takes that tag off in makeGroup', async () => {
      const { outcome } = await changer.makeGroup({ title: '', slug: '2026-12/boats' }, ['c'])

      expect(tagger.tag).toHaveBeenCalledWith(BOATS, ['c'])
      expect(tagger.untagWithTagsBelow).toHaveBeenCalledWith(TRAMS, ['c'])
      expect(outcome.failure).toBeNull()
    })

    it('takes that tag off in addPhotos', async () => {
      stores.posts.saveFound([trams, aFoundGroup({ tagName: BOATS, photos: [aFoundPhoto()] })])

      await changer.addPhotos(2, ['c'])

      expect(tagger.tag).toHaveBeenCalledWith(BOATS, ['c'])
      expect(tagger.untagWithTagsBelow).toHaveBeenCalledWith(TRAMS, ['c'])
    })

    it('asks Immich nothing when the grouping of that post is undone', async () => {
      await expect(changer.undoGrouping(1, ['c'])).rejects.toThrow(PostingRefusal.locked())

      expect(tagger.untag).not.toHaveBeenCalled()
    })
  })

  describe('undoGrouping', () => {
    it("takes the group's own tag off those photos", async () => {
      tagger.untag.mockResolvedValue(change)

      const undone = await changer.undoGrouping(1, ['a'])

      expect(tagger.untag).toHaveBeenCalledWith(TRAMS, ['a'])
      expect([undone.postId, undone.outcome.tagChange]).toEqual([1, change])
    })

    it('throws PostingRefusal when there is no such post', async () => {
      await expect(changer.undoGrouping(7, ['a'])).rejects.toThrow(PostingRefusal.notHere())
    })
  })

  it('takes off the tag and those below it in takeOut', async () => {
    tagger.untagWithTagsBelow.mockResolvedValue(change)

    const taken = await changer.takeOut(1, ['c'])

    expect(tagger.untagWithTagsBelow).toHaveBeenCalledWith(TRAMS, ['c'])
    expect([taken.postId, taken.outcome.tagChange]).toEqual([1, change])
  })
})
