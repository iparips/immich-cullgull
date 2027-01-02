import { PixelfedSession } from './models/pixelfed-session'
import { ServerLimits } from './models/server-limits'
import { PixelfedError } from './pixelfed-error'
import type { PixelfedRequestSender } from './pixelfed-request-sender'

interface InstanceAnswer {
  configuration?: {
    statuses?: { max_characters?: unknown; max_media_attachments?: unknown }
    media_attachments?: { image_size_limit?: unknown }
  }
}

interface ConfigAnswer {
  limits?: { media?: { max_alt_text_length?: unknown } }
}

/**
 * Reads how much a Pixelfed server takes in one post.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class LimitsReader {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /** Throws PixelfedError when a limit is absent or not above zero. */
  async readLimits(server: string): Promise<ServerLimits> {
    const session = new PixelfedSession(server, null)
    const [instance, config] = await Promise.all([
      this.sender.sendJson<InstanceAnswer>(session, { method: 'GET', path: '/api/v2/instance' }),
      this.sender.sendJson<ConfigAnswer>(session, { method: 'GET', path: '/api/v2.1/config' }),
    ])
    const { statuses, media_attachments: photos } = instance?.configuration ?? {}
    const checkLimit = (value: unknown) => LimitsReader.checkLimit(value, server)
    return new ServerLimits(
      checkLimit(statuses?.max_characters),
      checkLimit(statuses?.max_media_attachments),
      checkLimit(photos?.image_size_limit),
      checkLimit(config?.limits?.media?.max_alt_text_length),
    )
  }

  private static checkLimit(value: unknown, server: string): number {
    if (typeof value === 'number' && value > 0) return value
    throw PixelfedError.notPixelfed(server)
  }
}
