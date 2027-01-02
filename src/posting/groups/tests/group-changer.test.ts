// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { TagChange } from '../../../shared/immich/models/tag-change'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { GroupReader, GroupTagger } from '../../immich'
import { AlbumGroups } from '../../immich/models/album-groups'
import { PostingRefusal } from '../../models/posting-refusal'
import { TagPattern } from '../../rules'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AlbumImporter } from '../album-importer'
import { GroupChanger } from '../group-changer'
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
  let changer: GroupChanger

  beforeEach(async () => {
    vi.resetAllMocks()
    stores = buildGroupStores(openTestDatabase())
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos)
    const checker = new GroupingChecker(stores.posts, loosePhotos, new TagPattern())
    const importer = new AlbumImporter(reader as unknown as GroupReader, stores, () => 0)
    changer = new GroupChanger(checker, stores.posts, tagger as unknown as GroupTagger, importer)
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
