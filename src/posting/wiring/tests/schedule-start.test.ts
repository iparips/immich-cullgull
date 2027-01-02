// @vitest-environment node
import { mkdir, rename } from 'node:fs/promises'
import { dirname } from 'node:path'
import sharp from 'sharp'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MistralSettings } from '../../../shared/mistral'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { AccountRepository } from '../../accounts'
import { DeliveryRepository } from '../../deliveries'
import { TokenCipher } from '../../secrets'
import { PostingConfig } from '../../server'
import type { SqlDatabase } from '../../store'
import { SuggestionRepository } from '../../suggestions'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'
import { openEmptyDatabase } from '../../testUtils/open-test-database'
import type { PostsView } from '../../wire/models/posts-view'
import { PostingServerFactory } from '../posting-server-factory'
import type { PostingSide } from '../posting-side'

const TRAMS = { id: 'tag-1', value: 'cullgull/2026-12/trams' }
const MISTRAL = new MistralSettings('mistral-key', 'a-model')
const LIST = 'GET /api/v1/accounts/1/statuses'
const asset = {
  id: 'photo-1',
  originalFileName: 'a.jpg',
  fileCreatedAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  type: 'IMAGE',
  thumbhash: 'AAAA',
  isEdited: false,
}

/** An Immich whose album holds one photo, in the group trams. */
async function buildImmich(calls: string[]): Promise<FetchFn> {
  const create = { width: 8, height: 8, channels: 3, background: 'red' } as const
  const picture = new Uint8Array(await sharp({ create }).jpeg().toBuffer())
  const answers: Record<string, () => Response> = {
    'GET /api/tags': () => Response.json([TRAMS]),
    'POST /api/search/metadata': () =>
      Response.json({ assets: { items: [asset], nextCursor: null } }),
    'GET /api/assets/photo-1/thumbnail': () => new Response(picture),
  }
  return (url, init) => {
    const route = `${init.method ?? 'GET'} ${new URL(url).pathname}`
    calls.push(route)
    return Promise.resolve(answers[route]())
  }
}

/** Trams was approved on its page at 11:00 in Paris, for 18:00 each day. */
describe('The schedule of PostingServerFactory', () => {
  let calls: string[]
  let database: SqlDatabase
  let pixelfed: FakePixelfedServer
  let side: PostingSide
  const send = async (path: string, method = 'GET', body?: object) => {
    const headers = { host: 'posts.test', origin: 'http://posts.test' }
    const init = { method, headers, body: JSON.stringify(body) }
    return (await side.server.handle(new Request(`http://posts.test${path}`, init))).json()
  }

  async function buildSide(): Promise<PostingSide> {
    const keyFile = await aKeyFile()
    const repoRoot = dirname(keyFile)
    await mkdir(`${repoRoot}/secrets`)
    await rename(keyFile, `${repoRoot}/secrets/posting.key`)
    const immichFn = await buildImmich(calls)
    const fetchFn: FetchFn = (url, init) => {
      if (url.startsWith('http://immich.test')) return immichFn(url, init)
      calls.push(`${init.method} ${new URL(url).pathname}`)
      return pixelfed.fetchFn(url, init)
    }
    const config = new PostingConfig('http://immich.test', 'a-key', 'posts.test', MISTRAL)
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const built = PostingServerFactory.build({ config, database, repoRoot, fetchFn, logger })
    const cipher = new TokenCipher(`${repoRoot}/secrets/posting.key`)
    await new AccountRepository(database, cipher).save(aPixelfedAccount(), 'a-token')
    return built
  }

  async function approveTrams(): Promise<void> {
    await send('/api/album', 'PUT', { id: 'album-1', name: 'Lisbon' })
    const times = { weekdays: [0, 1, 2, 3, 4, 5, 6], clockTime: '18:00', timeZone: 'Europe/Paris' }
    await send('/api/posting-times', 'PUT', times)
    const { groups } = (await send('/api/posts')) as PostsView
    const [{ assetId, preparedKey }] = groups[0].photos
    const photos = [{ assetId, altText: 'A tram', preparedKey }]
    const account = { username: 'ada', server: 'pixelfed.example' }
    await send('/api/queue/1', 'POST', { ...account, caption: 'Trams at night', photos })
  }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout'] })
    vi.setSystemTime('2027-01-02T10:00:00.000Z')
    calls = []
    database = openEmptyDatabase()
    pixelfed = aFakePixelfedServer()
    side = await buildSide()
    await approveTrams()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sends a group that was approved by request, once its posting time has come', async () => {
    await side.startFn()
    expect(pixelfed.posts).toEqual([])

    vi.setSystemTime('2027-01-02T17:00:00.000Z')
    await vi.advanceTimersByTimeAsync(15_000)
    await vi.waitFor(() => expect(pixelfed.posts).toHaveLength(1))

    expect(pixelfed.posts).toMatchObject([{ caption: 'Trams at night' }])
  })

  it('sends the queued group after a stop, and asks nothing for one that was being written', async () => {
    database.exec("INSERT INTO post (tag_name) VALUES ('cullgull/2026-12/boats')")
    const suggestions = new SuggestionRepository(database)
    suggestions.begin(2, [null])

    await side.startFn()
    vi.setSystemTime('2027-01-02T17:00:00.000Z')
    await vi.advanceTimersByTimeAsync(15_000)
    await vi.waitFor(() => expect(pixelfed.posts).toHaveLength(1))

    expect(suggestions.find(2)?.state).toBe('failed')
    expect(calls).not.toContain('POST /v1/chat/completions')
  })

  it('looks for an unknown post before it reads the album', async () => {
    new DeliveryRepository(database, Date.now).begin(1, aPixelfedAccount(), aNewAttempt())
    vi.setSystemTime('2027-01-02T17:00:00.000Z')
    calls.splice(0)

    await side.startFn()
    await vi.waitFor(() => expect(calls).toContain('GET /api/tags'))

    expect(calls[0]).toBe(LIST)
  })
})
