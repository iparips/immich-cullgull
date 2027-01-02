import { RemoteId } from '../remote-id'

interface PostAnswer {
  id?: unknown
  url?: unknown
  created_at?: unknown
  media_attachments?: unknown
}

/** A post as its server holds it. */
export class RemotePost {
  constructor(
    readonly id: string,
    /** The server's own address when the JSON has no http or https link. */
    readonly url: string,
    /** An ISO time. Null when the JSON has none that can be read. */
    readonly createdAt: string | null,
    /** Null when the JSON has no list of photos that all have an ID. */
    readonly mediaIds: readonly string[] | null,
  ) {}

  /** Null when the JSON has no ID. */
  static read(json: unknown, server: string): RemotePost | null {
    const answer = (json ?? {}) as PostAnswer
    const id = RemoteId.read(answer.id)
    if (id === null) return null
    const url = RemotePost.readUrl(answer.url) ?? server
    const createdAt = RemotePost.readTime(answer.created_at)
    return new RemotePost(id, url, createdAt, RemotePost.readMediaIds(answer.media_attachments))
  }

  private static readUrl(value: unknown): string | null {
    const url = typeof value === 'string' ? URL.parse(value) : null
    return url !== null && ['http:', 'https:'].includes(url.protocol) ? url.href : null
  }

  private static readTime(value: unknown): string | null {
    const time = typeof value === 'string' ? Date.parse(value) : NaN
    return Number.isNaN(time) ? null : new Date(time).toISOString()
  }

  private static readMediaIds(value: unknown): readonly string[] | null {
    if (!Array.isArray(value)) return null
    const ids = value.map((media: { id?: unknown } | null) => RemoteId.read(media?.id))
    return ids.every((id) => id !== null) ? ids : null
  }
}
