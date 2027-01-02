// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { AccountRepository } from '../../accounts'
import { LoosePhotoReader } from '../../groups'
import { AlbumChoice } from '../../groups/models/album-choice'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { PhotoRecipe } from '../../photos'
import { ApprovedPhotos } from '../../queue'
import { TagPattern } from '../../rules'
import { TokenCipher } from '../../secrets'
import type { SqlDatabase } from '../../store'
import { aNewAttempt, aNewUpload } from '../../testUtils/a-delivery'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { buildQueueParts, type TestQueueParts } from '../../testUtils/queue-parts'
import { buildViewStores } from '../../testUtils/view-stores'
import { PostsViewReader, type ViewStores } from '../posts-view-reader'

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

const NO_QUEUE = {
  postIds: [],
  dates: [],
  times: null,
  pausedBy: null,
  removals: [],
  turn: null,
}

describe('PostsViewReader', () => {
  let database: SqlDatabase
  let accounts: AccountRepository
  let stores: ViewStores
  let reader: PostsViewReader
  let queueParts: TestQueueParts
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

  const beginTrams = () => {
    const account = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
    return stores.deliveries.begin(1, account, aNewAttempt()).attempts[0].id
  }
  const publishTrams = () =>
    stores.deliveries.markPublished(1, beginTrams(), {
      id: '77',
      url: 'https://pixelfed.example/p/ada/77',
      createdAt: null,
      mediaIds: null,
    })

  beforeEach(async () => {
    database = openTestDatabase()
    accounts = new AccountRepository(database, new TokenCipher(await aKeyFile()))
    stores = buildViewStores(database, true)
    queueParts = buildQueueParts({ database, accounts, ...stores }, Date.now)
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries)
    reader = new PostsViewReader(accounts, stores, new TagPattern(), loosePhotos)
  })

  describe('when no account is connected', () => {
    beforeEach(saveAlbum)

    it('reads no limits, no groups, no photos and no history', () => {
      publishTrams()

      const { album, readAt, strayTags, tagPattern: pattern, ...rest } = reader.read(true)

      expect([album?.name, readAt, strayTags.length, pattern]).toEqual([
        'Lisbon',
        '2027-01-01T10:00:00.000Z',
        1,
        tagPattern,
      ])
      expect(rest).toEqual({
        limits: null,
        groups: [],
        loosePhotos: [],
        publishedPhotos: [],
        limitsWarning: null,
        history: [],
        mistral: { hasKey: true, isOn: true },
        queue: NO_QUEUE,
      })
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
        publishedPhotos: [],
        strayTags: [],
        tagPattern,
        limitsWarning: null,
        history: [],
        mistral: { hasKey: true, isOn: true },
        queue: NO_QUEUE,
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

      it('has a queued group in the Queue, and still among the groups', () => {
        queueParts.queue.add(1, new ApprovedPhotos({ a: 'AAAA', b: 'AAAA' }), null)

        const { groups, queue } = reader.read()

        expect(queue.postIds).toEqual([1])
        expect(groups.map(({ postId }) => postId)).toEqual([1])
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
              { ...photoA, preparedKey: keyOf(a), earlierPosts: [], isSuggested: false },
              { ...photoB, preparedKey: keyOf(b), earlierPosts: [], isSuggested: false },
            ],
            videoCount: 2,
            delivery: null,
            suggestion: null,
          },
        ])
      })

      it('reads what Mistral wrote for a group, and marks its photo', () => {
        database.exec('INSERT INTO suggestion (post_id, is_to_review) VALUES (1, 1)')
        database.exec(
          "INSERT INTO suggested_text (post_id, asset_id, origin) VALUES (1, 'b', 'suggested')",
        )

        const [{ suggestion, photos }] = reader.read().groups

        expect(suggestion?.isToReview).toBe(true)
        expect(photos.map(({ isSuggested }) => isSuggested)).toEqual([false, true])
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

      it('keeps an unknown post among the groups when all its photos left the album', () => {
        stores.deliveries.markUnknown(1, beginTrams(), { reason: 'No answer.', checkAfter: null })
        stores.posts.saveFound([])

        const groups = reader.read().groups.map(({ name, delivery }) => [name, delivery?.state])

        expect(groups).toEqual([['2026-12/trams', 'unknown']])
      })

      it('keeps the files of a failed post', () => {
        stores.deliveries.markFailed(1, beginTrams(), 'No')

        expect(reader.listKeys()).toEqual(new Set([keyOf(a), keyOf(b)]))
      })

      describe('and its group was published', () => {
        beforeEach(publishTrams)

        it('moves it from the groups to the history', () => {
          const { groups, history } = reader.read()

          expect(groups).toEqual([])
          expect(history.map(({ name }) => name)).toEqual(['2026-12/trams'])
        })

        it('tells its photos in the album from the loose ones', () => {
          stores.deliveries.saveUpload(1, aNewUpload({ assetId: 'a' }))

          const { loosePhotos, publishedPhotos } = reader.read()

          expect(loosePhotos).toEqual([aPhoto({ id: 'c' })])
          expect(publishedPhotos.map(({ photo }) => photo)).toEqual([aPhoto({ id: 'a' })])
        })

        it('has none of its photos in view', () => {
          expect(reader.findPhoto(keyOf(b))).toBeNull()
          expect(reader.listKeys()).toEqual(new Set())
        })
      })
    })
  })
})
