// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { AccountRepository } from '../../accounts'
import { type GroupStores, LoosePhotoReader } from '../../groups'
import { AlbumChoice } from '../../groups/models/album-choice'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { PhotoRecipe } from '../../photos'
import { TagPattern } from '../../rules'
import { TokenCipher } from '../../secrets'
import type { SqlDatabase } from '../../store'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { PostsViewReader } from '../posts-view-reader'

const MAX_BYTES = 8_000_000
const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'
const a = aFoundPhoto({ assetId: 'a', fileName: 'a.jpg', otherTags: [BOATS] })
const b = aFoundPhoto({ assetId: 'b', fileName: 'b.jpg' })
const keyOf = (photo: typeof a) => PhotoRecipe.buildKey(photo, MAX_BYTES)
const limits = aServerLimits({ maxPhotoBytes: MAX_BYTES })
const tagPattern = {
  shape: 'cullgull/{year}-{month}/{title}',
  example: 'cullgull/2026-12/lisbon-trams',
}

describe('PostsViewReader', () => {
  let database: SqlDatabase
  let accounts: AccountRepository
  let stores: GroupStores
  let reader: PostsViewReader
  const saveAlbum = () => {
    stores.posts.savePost(TRAMS, 'Trams')
    stores.posts.saveFound([aFoundGroup({ tagName: TRAMS, photos: [a, b], videoCount: 2 })])
    stores.albumPhotos.save([aPhoto({ id: 'a' }), aPhoto({ id: 'c' })])
    stores.posts.saveCaption(1, 'Trams at night')
    stores.posts.saveAltText(1, 'b', 'A yellow tram')
    stores.choices.save(
      new AlbumChoice({ id: 'album-1', name: 'Lisbon' }, '2027-01-01T10:00:00.000Z', [
        { tagName: 'cullgull/trams', photoCount: 3 },
      ]),
    )
  }

  beforeEach(async () => {
    database = openTestDatabase()
    accounts = new AccountRepository(database, new TokenCipher(await aKeyFile()))
    stores = buildGroupStores(database)
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos)
    reader = new PostsViewReader(accounts, stores, new TagPattern(), loosePhotos)
  })

  describe('when no account is connected', () => {
    beforeEach(saveAlbum)

    it('reads no limits, no groups and no loose photos', () => {
      const view = reader.read(true)

      expect([view.limits, view.groups, view.loosePhotos, view.limitsWarning]).toEqual([
        null,
        [],
        [],
        null,
      ])
    })

    it('has no photo in view', () => {
      expect(reader.listKeys()).toEqual(new Set())
    })
  })

  describe('when an account is connected', () => {
    beforeEach(() =>
      accounts.save(aPixelfedAccount({ server: 'https://pixelfed.example', limits }), 'a-token'),
    )

    it('reads no album and no time when none was chosen', () => {
      expect(reader.read()).toEqual({
        album: null,
        readAt: null,
        limits,
        groups: [],
        loosePhotos: [],
        strayTags: [],
        tagPattern,
        limitsWarning: null,
      })
    })

    describe('and an album was read', () => {
      beforeEach(saveAlbum)

      it('reads the album, when it was read, and the stray tags', () => {
        const { album, readAt, strayTags } = reader.read()

        expect({ album, readAt, strayTags }).toEqual({
          album: { id: 'album-1', name: 'Lisbon' },
          readAt: '2027-01-01T10:00:00.000Z',
          strayTags: [{ tagName: 'cullgull/trams', photoCount: 3 }],
        })
      })

      it('reads each group with its names, its text and a key for each photo', () => {
        const photoA = { assetId: 'a', fileName: 'a.jpg', otherTags: [BOATS], altText: '' }
        const photoB = { assetId: 'b', fileName: 'b.jpg', otherTags: [], altText: 'A yellow tram' }

        expect(reader.read().groups).toEqual([
          {
            postId: 1,
            name: '2026-12/trams',
            tagName: TRAMS,
            title: 'Trams',
            caption: 'Trams at night',
            photos: [
              { ...photoA, preparedKey: keyOf(a) },
              { ...photoB, preparedKey: keyOf(b) },
            ],
            videoCount: 2,
          },
        ])
      })

      it('reads the photos of the album that are in no group', () => {
        expect(reader.read().loosePhotos).toEqual([aPhoto({ id: 'c' })])
      })

      it('warns, naming the host, when the limits are old', () => {
        expect(reader.read(true).limitsWarning).toBe(
          'Could not read the limits of pixelfed.example. The ones shown are from an earlier refresh.',
        )
      })

      it('finds a photo by its key, with its place and the size limit', () => {
        expect(reader.findPhoto(keyOf(b))).toEqual({
          found: b,
          groupName: '2026-12/trams',
          position: 2,
          maxBytes: MAX_BYTES,
        })
      })

      it('finds nothing by another key', () => {
        expect(reader.findPhoto('another')).toBeNull()
      })

      it('lists the key of every photo in view', () => {
        expect(reader.listKeys()).toEqual(new Set([keyOf(a), keyOf(b)]))
      })

      it('finds a photo of two groups in the first by name', () => {
        stores.posts.saveFound([
          aFoundGroup({ tagName: BOATS, photos: [a] }),
          aFoundGroup({ tagName: TRAMS, photos: [b, a] }),
        ])

        expect(reader.findPhoto(keyOf(a))?.groupName).toBe('2026-12/boats')
      })
    })
  })
})
