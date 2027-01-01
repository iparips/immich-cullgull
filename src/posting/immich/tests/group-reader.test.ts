// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { AlbumReader, AssetSearcher } from '../../../shared/immich'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'
import { TagPattern } from '../../rules'
import { GroupReader } from '../group-reader'
import { PostTagReader } from '../post-tag-reader'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'

const anAsset = (id: string, tags: string[], fields: object = {}) => ({
  tags,
  asset: {
    id,
    originalFileName: `${id}.jpg`,
    fileCreatedAt: '2026-05-01T10:00:00.000Z',
    updatedAt: '2026-05-02T10:00:00.000Z',
    type: 'IMAGE',
    thumbhash: 'AAAA',
    isEdited: false,
    ...fields,
  },
})
type TestAsset = ReturnType<typeof anAsset>

const listWithParents = (tag: string) =>
  tag.split('/').map((_, index, parts) => parts.slice(0, index + 1).join('/'))

interface SearchBody {
  filter: { tagIds?: { any: string[] } }
}

/** As Immich does: a search for a tag finds the photos of the tags under it too. */
const findAssets = (assets: TestAsset[], { filter: { tagIds } }: SearchBody) =>
  assets
    .filter(
      ({ tags }) =>
        tagIds === undefined ||
        tags.flatMap(listWithParents).some((tag) => tagIds.any.includes(`id of ${tag}`)),
    )
    .map(({ asset }) => asset)

const readGroups = async (assets: TestAsset[], emptyTags: string[] = []) => {
  const { sender, sendJson } = aFakeSender()
  const names = [...assets.flatMap(({ tags }) => tags), ...emptyTags].flatMap(listWithParents)
  sendJson.mockImplementation((_, path, body) => {
    if (path === '/api/tags') {
      return Promise.resolve([...new Set(names)].map((value) => ({ id: `id of ${value}`, value })))
    }
    const items = findAssets(assets, body as SearchBody)
    return Promise.resolve({ assets: { items, nextCursor: null } })
  })
  const pattern = new TagPattern()
  const tagReader = new PostTagReader(sender, pattern)
  const searcher = new AssetSearcher(sender)
  const reader = new GroupReader(tagReader, searcher, pattern, new AlbumReader(sender, searcher))
  return { sendJson, found: await reader.readGroups('album-1') }
}

describe('GroupReader', () => {
  describe('readGroups', () => {
    /** Each group as its tag, then its photos' IDs. */
    const readIds = async (assets: TestAsset[]) =>
      (await readGroups(assets)).found.groups.map(({ tagName, photos }) => [
        tagName,
        photos.map(({ assetId }) => assetId),
      ])
    /** Each group's tag with the other tags of its first photo, then the strays. */
    const readOtherTags = async (assets: TestAsset[]) => {
      const { groups, strayTags } = (await readGroups(assets)).found
      return {
        groups: groups.map((group) => [group.tagName, group.photos[0].otherTags]),
        strayTags,
      }
    }
    const readPhoto = async (fields: object) =>
      (await readGroups([anAsset('a', [TRAMS], fields)])).found.groups[0].photos[0]

    it("searches each tag in the album's timeline, with the camera's details", async () => {
      const { sendJson } = await readGroups([anAsset('a', ['cullgull'])])

      expect(sendJson).toHaveBeenCalledWith('POST', '/api/search/metadata', {
        filter: {
          albumIds: { any: ['album-1'] },
          visibility: { eq: 'timeline' },
          tagIds: { any: ['id of cullgull'] },
          trashedAt: { eq: null },
        },
        withExif: true,
        size: 1000,
        cursor: undefined,
      })
    })

    it('searches four tags at a time', async () => {
      const { sender, sendJson } = aFakeSender()
      const tags = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, value: `cullgull/${id}` }))
      sendJson.mockResolvedValueOnce(tags).mockReturnValue(new Promise(() => {}))
      const pattern = new TagPattern()
      const tagReader = new PostTagReader(sender, pattern)

      const searcher = new AssetSearcher(sender)
      const albums = new AlbumReader(sender, searcher)

      void new GroupReader(tagReader, searcher, pattern, albums).readGroups('album-1')
      await new Promise((resolveFn) => setTimeout(resolveFn))

      const searches = sendJson.mock.calls.filter(([, path]) => path === '/api/search/metadata')
      expect(searches).toHaveLength(4)
    })

    it('returns groups by name, with their photos in the order taken', async () => {
      const groups = await readIds([
        anAsset('late', [TRAMS], { fileCreatedAt: '2026-05-01T12:00:00.000Z' }),
        anAsset('early', [TRAMS], { fileCreatedAt: '2026-05-01T09:00:00.000Z' }),
        anAsset('boat', [BOATS]),
      ])

      expect(groups).toEqual([
        [BOATS, ['boat']],
        [TRAMS, ['early', 'late']],
      ])
    })

    it('orders photos taken at the same moment by ID', async () => {
      expect(await readIds([anAsset('b', [TRAMS]), anAsset('a', [TRAMS])])).toEqual([
        [TRAMS, ['a', 'b']],
      ])
    })

    it('names the other tag in both groups when a photo has two titles', async () => {
      expect(await readOtherTags([anAsset('a', [TRAMS, BOATS])])).toEqual({
        groups: [
          [BOATS, [TRAMS]],
          [TRAMS, [BOATS]],
        ],
        strayTags: [],
      })
    })

    it('names the deeper tag when a photo is tagged a level below the title', async () => {
      expect(await readOtherTags([anAsset('a', [`${TRAMS}/night`])])).toEqual({
        groups: [[TRAMS, [`${TRAMS}/night`]]],
        strayTags: [],
      })
    })

    it('names only the deeper of a tag and its parent in another group', async () => {
      const { groups } = await readOtherTags([anAsset('a', [BOATS, `${TRAMS}/night`])])

      expect(groups).toContainEqual([BOATS, [`${TRAMS}/night`]])
    })

    it.each(['cullgull/2026-12', 'cullgull/trams'])(
      'names no other tag, and no stray, when a photo with a title has %s too',
      async (tag) => {
        expect(await readOtherTags([anAsset('a', [TRAMS, tag])])).toEqual({
          groups: [[TRAMS, []]],
          strayTags: [],
        })
      },
    )

    it('counts photos with no title under their tags, in no group', async () => {
      const { found } = await readGroups([
        anAsset('a', ['cullgull/trams']),
        anAsset('b', ['cullgull']),
        anAsset('c', ['cullgull/2026-12']),
        anAsset('d', ['cullgull/2026-12']),
      ])

      expect(found).toEqual({
        groups: [],
        strayTags: [
          { tagName: 'cullgull', photoCount: 1 },
          { tagName: 'cullgull/2026-12', photoCount: 2 },
          { tagName: 'cullgull/trams', photoCount: 1 },
        ],
        photos: ['a', 'b', 'c', 'd'].map((id) => expect.objectContaining({ id })),
      })
    })

    it('counts a photo under two stray tags as deep once, under the first by name', async () => {
      const { found } = await readGroups([anAsset('a', ['cullgull/trams', 'cullgull/boats'])])

      expect(found.strayTags).toEqual([{ tagName: 'cullgull/boats', photoCount: 1 }])
    })

    it('counts a video with a title for its group, and not among its photos', async () => {
      const { found } = await readGroups([anAsset('film', [TRAMS], { type: 'VIDEO' })])

      expect(found.groups).toEqual([
        { tagId: `id of ${TRAMS}`, tagName: TRAMS, photos: [], videoCount: 1 },
      ])
    })

    it('does not count a video with no title as a stray', async () => {
      const { found } = await readGroups([anAsset('film', ['cullgull/trams'], { type: 'VIDEO' })])

      expect(found.strayTags).toEqual([])
    })

    it('gives no group for a tag with nothing in the album', async () => {
      expect((await readGroups([], [TRAMS])).found).toEqual({
        groups: [],
        strayTags: [],
        photos: [],
      })
    })

    it('returns every photo of the album, oldest first, whether or not it is tagged', async () => {
      const { found } = await readGroups([
        anAsset('late', [], { fileCreatedAt: '2026-05-01T12:00:00.000Z' }),
        anAsset('early', [TRAMS]),
      ])

      expect(found.photos.map(({ id }) => id)).toEqual(['early', 'late'])
    })

    it('leaves a video out of the photos of the album', async () => {
      expect((await readGroups([anAsset('film', [], { type: 'VIDEO' })])).found.photos).toEqual([])
    })

    it('returns what Immich knows of a photo and its camera', async () => {
      const camera = {
        make: 'Any',
        model: 'Any One',
        lensModel: 'Any 35mm',
        fNumber: 2.8,
        exposureTime: '1/250',
        iso: 200,
        focalLength: 35,
      }

      const photo = await readPhoto({ exifInfo: { ...camera, city: 'Lisbon', fileSizeInByte: 1 } })

      expect(photo).toEqual({
        assetId: 'a',
        fileName: 'a.jpg',
        isEdited: false,
        pictureVersion: 'AAAA',
        camera,
        otherTags: [],
      })
    })

    it('returns no camera details when Immich has none', async () => {
      expect((await readPhoto({})).camera).toEqual({
        make: null,
        model: null,
        lensModel: null,
        fNumber: null,
        exposureTime: null,
        iso: null,
        focalLength: null,
      })
    })

    it('gives a version that starts with none when Immich has no thumbhash', async () => {
      expect((await readPhoto({ thumbhash: null })).pictureVersion).toBe('none')
    })

    it('gives an edited photo a version that changes with its last change', async () => {
      const { pictureVersion, isEdited } = await readPhoto({ isEdited: true })

      expect([pictureVersion, isEdited]).toEqual(['AAAA 2026-05-02T10:00:00.000Z', true])
    })
  })
})
