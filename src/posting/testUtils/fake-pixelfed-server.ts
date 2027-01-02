import type { FetchFn } from '../../shared/wire/models/fetch-fn'

const HOUR_MS = 3_600_000

interface FakePost {
  id: string
  caption: string
  mediaIds: readonly string[]
  createdMs: number
}

interface FakeUpload {
  fileName: string
  altText: string | null
  uploadedMs: number
}

/** A request as it came. route is such as "POST /api/v1/statuses", with no query. */
interface FakeRequest {
  route: string
  query: URLSearchParams
  init: RequestInit
}

type AnswerFn = (request: FakeRequest) => Response | Promise<Response>

/**
 * A Pixelfed that keeps uploads and posts in memory, for account 1, ada. An upload joins one post
 * only and lasts two hours, and a key gives the same post for an hour.
 */
export class FakePixelfedServer {
  /** Newest first. */
  readonly posts: FakePost[] = []
  readonly uploads = new Map<string, FakeUpload>()
  readonly routes: string[] = []
  private readonly keys = new Map<string, FakePost>()
  private readonly nextAnswers = new Map<string, AnswerFn>()
  private lastId = 100

  constructor(private readonly nowFn: () => number) {}

  readonly fetchFn: FetchFn = async (url, init) => {
    const { pathname, searchParams } = new URL(url)
    const request = { route: `${init.method} ${pathname}`, query: searchParams, init }
    this.routes.push(request.route)
    const answerFn = this.nextAnswers.get(request.route)
    this.nextAnswers.delete(request.route)
    return answerFn ? answerFn(request) : this.answer(request)
  }

  /** Once, and in place of doing the work. */
  answerNext(route: string, answerFn: AnswerFn): void {
    this.nextAnswers.set(route, answerFn)
  }

  refuseNext(route: string, status: number, message: string): void {
    this.answerNext(route, () => Response.json({ message }, { status }))
  }

  /** Does the work once, and then never answers. */
  loseNextAnswer(route: string): void {
    this.answerNext(route, (request) => {
      this.answer(request)
      throw new TypeError('The connection closed')
    })
  }

  /** As if made without Cullgull. */
  addPost(createdMs: number, mediaIds: readonly string[] = []): FakePost {
    const post = { id: this.buildId(), caption: '', mediaIds, createdMs }
    this.posts.unshift(post)
    return post
  }

  addUpload(mediaId: string): void {
    this.uploads.set(mediaId, { fileName: '', altText: null, uploadedMs: this.nowFn() })
  }

  countRequests(route: string): number {
    return this.routes.filter((sent) => sent === route).length
  }

  private answer(request: FakeRequest): Response {
    const { route } = request
    if (route === 'GET /api/v1/accounts/verify_credentials') {
      return Response.json({ id: '1', username: 'ada' })
    }
    if (route === 'POST /api/v2/media') return this.takeUpload(request.init.body as FormData)
    if (route === 'POST /api/v1/statuses') return this.makePost(request.init)
    if (route === 'GET /api/v1/accounts/1/statuses') return this.listPosts(request.query)
    if (route.startsWith('GET /api/v1/media/')) return this.findUpload(route.split('/').at(-1))
    return Response.json({ message: 'Not found' }, { status: 404 })
  }

  private takeUpload(form: FormData): Response {
    const id = this.buildId()
    const altText = form.get('description') as string | null
    const { name: fileName } = form.get('file') as File
    this.uploads.set(id, { fileName, altText, uploadedMs: this.nowFn() })
    return Response.json({ id }, { status: 202 })
  }

  private makePost({ headers, body }: RequestInit): Response {
    const key = (headers as Record<string, string>)['idempotency-key']
    const earlier = this.keys.get(key)
    if (earlier && this.nowFn() - earlier.createdMs < HOUR_MS) return this.show(earlier)
    const { status, media_ids } = JSON.parse(body as string) as {
      status: string
      media_ids: string[]
    }
    if (!media_ids.every((id) => this.isUnused(id))) {
      return Response.json({ message: 'Invalid media' }, { status: 422 })
    }
    const post = Object.assign(this.addPost(this.nowFn(), media_ids), { caption: status })
    this.keys.set(key, post)
    return this.show(post)
  }

  private listPosts(query: URLSearchParams): Response {
    const beforeId = Number(query.get('max_id') ?? Infinity)
    const older = this.posts.filter(({ id }) => Number(id) < beforeId)
    const page = older.slice(0, Number(query.get('limit')))
    return Response.json(page.map((post) => this.buildJson(post)))
  }

  private findUpload(id = ''): Response {
    return this.isUnused(id)
      ? Response.json({ id })
      : Response.json({ message: 'Not found' }, { status: 404 })
  }

  private isUnused(id: string): boolean {
    const uploadedMs = this.uploads.get(id)?.uploadedMs ?? -Infinity
    const isKept = this.nowFn() - uploadedMs < 2 * HOUR_MS
    return isKept && !this.posts.some(({ mediaIds }) => mediaIds.includes(id))
  }

  private show(post: FakePost): Response {
    return Response.json(this.buildJson(post))
  }

  private buildJson({ id, caption, mediaIds, createdMs }: FakePost): object {
    return {
      id,
      content: caption,
      url: `https://pixelfed.example/p/ada/${id}`,
      created_at: new Date(createdMs).toISOString(),
      media_attachments: mediaIds.map((mediaId) => ({ id: mediaId })),
    }
  }

  private buildId(): string {
    this.lastId += 1
    return String(this.lastId)
  }
}

/** nowFn is the server's own clock. */
export function aFakePixelfedServer(nowFn: () => number = Date.now): FakePixelfedServer {
  return new FakePixelfedServer(nowFn)
}
