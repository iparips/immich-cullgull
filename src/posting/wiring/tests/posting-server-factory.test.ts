// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { PostRepository } from '../../groups'
import { PostingConfig, type PostingServer } from '../../server'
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
    const buildServer = (database = openEmptyDatabase()) =>
      PostingServerFactory.build({
        config: new PostingConfig('http://immich.test', 'a-key', 'posts.test'),
        database,
        repoRoot: '/nowhere',
        fetchFn,
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
      })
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
