import { MistralSettings } from '../../shared/mistral'
import { type Env, Hosting } from '../../shared/server'

const HOST_NAME = 'posts.cullgull.localhost'

export class PostingConfig {
  constructor(
    readonly immichUrl: string,
    readonly immichApiKey: string,
    /** The Host header that names the Posts page. */
    readonly host: string,
    /** Null without a key. */
    readonly mistral: MistralSettings | null,
  ) {}

  /** Null when POSTING_IMMICH_API_KEY is absent or blank. */
  static buildFromEnv(env: Env, port: number): PostingConfig | null {
    const apiKey = env.POSTING_IMMICH_API_KEY?.trim()
    if (!apiKey) return null
    const hosting = Hosting.buildFromEnv(env)
    // Culling needs this address too, and Cullgull does not start without it.
    const immichUrl = hosting.getReachableUrl(`${env.IMMICH_SERVER_URL}`.trim())
    const host = hosting.buildHost(HOST_NAME, port)
    return new PostingConfig(immichUrl, apiKey, host, MistralSettings.buildFromEnv(env))
  }
}
