// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { TagChange } from '../../../shared/immich/models/tag-change'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { GroupReader } from '../../immich'
import { AlbumGroups } from '../../immich/models/album-groups'
import { PostingRefusal } from '../../models/posting-refusal'
import { aFoundGroup } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AlbumImporter } from '../album-importer'
import type { GroupStores } from '../models/group-stores'
import type { ImportListener } from '../models/import-listener'

const TRAMS = 'cullgull/2026-12/trams'
const album = { id: 'album-1', name: 'Lisbon' }
const strays = (photoCount: number) => [{ tagName: 'cullgull/trams', photoCount }]
const trams = new AlbumGroups([aFoundGroup({ tagName: TRAMS })], strays(1), [aPhoto({ id: 'a' })])
const nothing = new AlbumGroups([], strays(2), [])

describe('AlbumImporter', () => {
  const reader = { readGroups: vi.fn<GroupReader['readGroups']>() }
  const nowFn = vi.fn<() => number>()
  const listener = { handleImported: vi.fn<ImportListener['handleImported']>() }
  let stores: GroupStores
  let importer: AlbumImporter
  const readSaved = () => ({
    choice: stores.choices.find(),
    tags: stores.posts.listPosts().map(({ tagName }) => tagName),
    photoIds: stores.albumPhotos.listPhotos().map(({ id }) => id),
  })
  const tramsSaved = {
    choice: { album, readAt: '2027-01-01T10:00:00.000Z', strayTags: strays(1) },
    tags: [TRAMS],
    photoIds: ['a'],
  }

  beforeEach(() => {
    vi.resetAllMocks()
    nowFn.mockReturnValue(Date.parse('2027-01-01T10:00:00.000Z'))
    stores = buildGroupStores(openTestDatabase())
    importer = new AlbumImporter(reader as unknown as GroupReader, stores, nowFn, listener)
  })

  it('throws PostingRefusal from importChosen when no album is chosen', async () => {
    await expect(importer.importChosen()).rejects.toThrow(
      new PostingRefusal('Choose an album first.'),
    )
  })

  describe('when an album was imported', () => {
    beforeEach(async () => {
      reader.readGroups.mockResolvedValue(trams)
      await importer.importAlbum(album)
    })

    it('has saved the groups, the photos, the strays, the choice and the time', () => {
      expect(reader.readGroups).toHaveBeenCalledWith('album-1')
      expect(readSaved()).toEqual(tramsSaved)
    })

    it('tells the listener once, after everything is saved', async () => {
      const savedThen: unknown[] = []
      listener.handleImported.mockImplementation(() => savedThen.push(readSaved()))

      await importer.importChosen()

      expect(savedThen).toEqual([tramsSaved])
    })

    it('does not tell the listener when Immich failed', async () => {
      listener.handleImported.mockClear()
      reader.readGroups.mockRejectedValue(new ImmichError('Could not reach Immich.', null))

      await expect(importer.importChosen()).rejects.toThrow(ImmichError)

      expect(listener.handleImported).not.toHaveBeenCalled()
    })

    it('replaces and returns what was found when importChosen reads it again', async () => {
      nowFn.mockReturnValue(Date.parse('2027-01-02T10:00:00.000Z'))
      reader.readGroups.mockResolvedValue(nothing)

      const found = await importer.importChosen()

      expect(reader.readGroups).toHaveBeenLastCalledWith('album-1')
      expect(found).toBe(nothing)
      expect(readSaved()).toEqual({
        choice: { album, readAt: '2027-01-02T10:00:00.000Z', strayTags: strays(2) },
        tags: [],
        photoIds: [],
      })
    })

    it('throws and keeps everything as it was when Immich fails', async () => {
      reader.readGroups.mockRejectedValue(new ImmichError('Immich answered 500', 500))

      await expect(importer.importAlbum({ id: 'album-2', name: 'Porto' })).rejects.toThrow(
        ImmichError,
      )

      expect(readSaved()).toEqual(tramsSaved)
    })

    it('waits for the first import before the second reads', async () => {
      const first = Promise.withResolvers<AlbumGroups>()
      reader.readGroups.mockClear()
      reader.readGroups.mockReturnValueOnce(first.promise).mockResolvedValueOnce(nothing)

      const imports = [importer.importChosen(), importer.importChosen()]
      await new Promise((resolveFn) => setTimeout(resolveFn))
      const readCount = reader.readGroups.mock.calls.length
      first.resolve(trams)
      await Promise.all(imports)

      expect(readCount).toBe(1)
      expect(readSaved().tags).toEqual([])
    })

    describe('importAfter', () => {
      const failure = new ImmichError('Immich answered 403', 403)
      const changeFn = vi.fn<() => Promise<TagChange>>()
      const change = new TagChange(['a'], [])

      beforeEach(() => {
        reader.readGroups.mockClear()
        reader.readGroups.mockResolvedValue(nothing)
      })

      it('returns the change, and reads the album after it', async () => {
        changeFn.mockImplementation(() => {
          expect(reader.readGroups).not.toHaveBeenCalled()
          return Promise.resolve(change)
        })

        const outcome = await importer.importAfter(changeFn)

        expect(outcome).toEqual({ tagChange: change, failure: null, isAlbumRead: true })
        expect(readSaved().tags).toEqual([])
      })

      it('waits for an import under way before it changes anything', async () => {
        const earlier = Promise.withResolvers<AlbumGroups>()
        reader.readGroups.mockReturnValueOnce(earlier.promise)
        changeFn.mockResolvedValue(change)

        const imports = [importer.importChosen(), importer.importAfter(changeFn)]
        await new Promise((resolveFn) => setTimeout(resolveFn))
        const changeCount = changeFn.mock.calls.length
        earlier.resolve(trams)
        await Promise.all(imports)

        expect(changeCount).toBe(0)
        expect(readSaved().tags).toEqual([])
      })

      it('returns the error and an empty change, and still reads, when the change fails', async () => {
        changeFn.mockRejectedValue(failure)

        const outcome = await importer.importAfter(changeFn)

        expect(outcome).toEqual({
          tagChange: { changedIds: [], refusals: [] },
          failure,
          isAlbumRead: true,
        })
        expect(readSaved().tags).toEqual([])
      })

      it('throws and reads nothing when the change fails with another error', async () => {
        changeFn.mockRejectedValue(new Error('A fault'))

        await expect(importer.importAfter(changeFn)).rejects.toThrow('A fault')

        expect(reader.readGroups).not.toHaveBeenCalled()
      })

      it('returns the change when the album cannot be read', async () => {
        changeFn.mockResolvedValue(change)
        reader.readGroups.mockRejectedValue(new ImmichError('Immich answered 500', 500))

        const outcome = await importer.importAfter(changeFn)

        expect(outcome).toEqual({ tagChange: change, failure: null, isAlbumRead: false })
      })

      it("returns the change's error when the album cannot be read either", async () => {
        changeFn.mockRejectedValue(failure)
        reader.readGroups.mockRejectedValue(new ImmichError('Immich answered 500', 500))

        const outcome = await importer.importAfter(changeFn)

        expect([outcome.failure, outcome.isAlbumRead]).toEqual([failure, false])
      })
    })
  })
})
