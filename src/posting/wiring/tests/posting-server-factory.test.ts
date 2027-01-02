// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { MistralSettings } from '../../../shared/mistral'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { AccountRepository } from '../../accounts'
import { DeliveryRepository } from '../../deliveries'
import { PostRepository } from '../../groups'
import { TokenCipher } from '../../secrets'
import { PostingConfig, type PostingServer } from '../../server'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import type { SqlDatabase } from '../../store'
import { SuggestionRepository, TextRepository } from '../../suggestions'
import { aFoundGroup } from '../../testUtils/a-found-photo'
import { openEmptyDatabase } from '../../testUtils/open-test-database'
import { PostingServerFactory } from '../posting-server-factory'

const TRAMS = 'cullgull/2026-12/trams'
const asset = {
  id: 'photo-1',
  originalFileName: 'a.jpg',
  fileCreatedAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  type: 'IMAGE',
  thumbhash: 'AAAA',
  isEdited: false,
}

type Answers = Record<string, (body: string) => unknown>

/** An Immich with one photo in its album, and no tag until one is made. */
function buildImmichAnswers(): Answers {
  const tags: object[] = []
  const tagged: object[] = []
  const add = (list: object[], item: object) => {
    list.push(item)
    return list
  }
  return {
    'GET /api/tags': () => tags,
    'PUT /api/tags': () => add(tags, { id: 'tag-1', value: TRAMS }),
    'PUT /api/tags/tag-1/assets': () => add(tagged, { id: 'photo-1', success: true }),
    'POST /api/search/metadata': (body) => {
      const isFound = !body.includes('tagIds') || tagged.length > 0
      return { assets: { items: isFound ? [asset] : [], nextCursor: null } }
    },
  }
}

function answerWith(answers: Answers): FetchFn {
  return (url, init) =>
    Promise.resolve(
      Response.json(answers[`${init.method} ${new URL(url).pathname}`](init.body as string)),
    )
}

describe('PostingServerFactory', () => {
  describe('build', () => {
    const fetchFn = vi.fn<FetchFn>()
    const buildSide = (database = openEmptyDatabase(), mistral: MistralSettings | null = null) =>
      PostingServerFactory.build({
        config: new PostingConfig('http://immich.test', 'a-key', 'posts.test', mistral),
        database,
        repoRoot: '/nowhere',
        fetchFn,
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
      })
    const buildServer = (database = openEmptyDatabase()) => buildSide(database).server
    const send = async (server: PostingServer, path: string, method = 'GET', body?: object) => {
      const headers = { host: 'posts.test', origin: 'http://posts.test' }
      const init = { method, headers, body: JSON.stringify(body) }
      return (await server.handle(new Request(`http://posts.test${path}`, init))).json()
    }
    const read = (path: string): Promise<unknown> => send(buildServer(), path)

    it('creates the tables and answers with no account when the database is empty', async () => {
      expect(await read('/api/connection')).toEqual({ account: null, signInFailure: null })
    })

    it('answers with no album and no groups when the database is empty', async () => {
      expect(await read('/api/posts')).toMatchObject({ album: null, groups: [] })
    })

    it('makes the tag in Immich, and tags the photo, from POST /api/posts', async () => {
      fetchFn.mockImplementation(answerWith(buildImmichAnswers()))
      const database = openEmptyDatabase()
      const server = buildServer(database)
      await send(server, '/api/album', 'PUT', { id: 'album-1', name: 'Lisbon' })

      const name = { title: 'Trams', slug: '2026-12/trams' }
      const answer = await send(server, '/api/posts', 'POST', { ...name, assetIds: ['photo-1'] })

      expect(answer).toMatchObject({ changedIds: ['photo-1'], problem: null })
      const posts = new PostRepository(database).listPosts()
      expect(posts.map(({ title, tagName, photos }) => [title, tagName, photos.length])).toEqual([
        ['Trams', TRAMS, 1],
      ])
    })

    const connect = async (database: SqlDatabase, username: string) => {
      const accounts = new AccountRepository(database, new TokenCipher(await aKeyFile()))
      await accounts.save(aPixelfedAccount({ username }), 'a-token')
    }

    it('shows a post cut off while publishing as unknown once it has started', async () => {
      const database = openEmptyDatabase()
      const { server, startFn } = buildSide(database)
      await connect(database, 'eve')
      const postId = new PostRepository(database).savePost(TRAMS, 'Trams')
      const ada = { server: 'https://pixelfed.example', id: '2', username: 'ada' }
      new DeliveryRepository(database, Date.now).begin(postId, ada, aNewAttempt())

      await startFn()

      const reason =
        'This went to @ada on pixelfed.example. Connect that account, then check again.'
      expect(await send(server, '/api/deliveries')).toEqual([
        {
          postId,
          delivery: { state: 'unknown', reason, fault: null, checkAfter: null, progress: null },
        },
      ])
    })

    it('refuses to publish a group that is not there', async () => {
      const database = openEmptyDatabase()
      const server = buildServer(database)
      await connect(database, 'ada')
      const body = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [] }

      expect(await send(server, '/api/posts/7/publish', 'POST', body)).toEqual({
        message: 'This photo or group is no longer here. Reload the page.',
      })
    })

    const saveTrams = async (database: SqlDatabase) => {
      await connect(database, 'ada')
      new PostRepository(database).saveFound([aFoundGroup({ tagName: TRAMS })])
    }

    it("asks Mistral for a group's text with the key of its config", async () => {
      const database = openEmptyDatabase()
      const { server } = buildSide(database, new MistralSettings('mistral-key', 'a-model'))
      await saveTrams(database)
      new TextRepository(database, new PostRepository(database)).saveTyped(1, 'photo-1', 'Trams')
      fetchFn.mockReset().mockImplementation(() => Promise.resolve(Response.json({})))

      await send(server, '/api/posts/1/suggestions', 'POST', { isAgain: false, unsaved: [] })

      await vi.waitFor(() =>
        expect(fetchFn).toHaveBeenCalledWith(
          'https://api.mistral.ai/v1/chat/completions',
          expect.objectContaining({
            headers: expect.objectContaining({ authorization: 'Bearer mistral-key' }),
          }),
        ),
      )
    })

    it('refuses to ask Mistral without a key, naming it', async () => {
      const request = { isAgain: false, unsaved: [] }

      expect(await send(buildServer(), '/api/posts/1/suggestions', 'POST', request)).toEqual({
        message: 'Add MISTRAL_API_KEY to .env to use this.',
      })
    })

    it('shows a group cut off while being written as failed as soon as it starts', async () => {
      const database = openEmptyDatabase()
      const { server, startFn } = buildSide(database)
      await saveTrams(database)
      new SuggestionRepository(database).begin(1, [null])

      const started = startFn()

      expect(await send(server, '/api/posts')).toMatchObject({
        groups: [{ suggestion: { state: 'failed' } }],
      })
      await started
    })

    it('asks the Immich of its config for the albums, with its key', async () => {
      fetchFn.mockResolvedValue(Response.json([]))

      const albums = await read('/api/albums')

      expect(fetchFn).toHaveBeenCalledWith(
        'http://immich.test/api/albums',
        expect.objectContaining({ headers: expect.objectContaining({ 'x-api-key': 'a-key' }) }),
      )
      expect(albums).toEqual([])
    })
  })
})
