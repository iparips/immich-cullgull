import { MistralSettings } from '../../shared/mistral'
import { type Env, Hosting } from '../../shared/server'

export const PAGE_PORT = 2285

const DEFAULT_FULL_SIZE_MEMORY_GB = 1.6
const DEFAULT_MISTRAL_MODEL = 'deepseek-v4-1-flash-1017'
const BYTES_PER_GB = 1e9
const BYTES_PER_PIXEL = 4

export class ServerConfig {
  constructor(
    readonly immichUrl: string,
    readonly apiKey: string,
    readonly fullSizePixelBudget: number,
    /** Null without a key. */
    readonly mistral: MistralSettings | null,
  ) {}

  static buildFromEnv(env: Env): ServerConfig {
    return new ServerConfig(
      Hosting.buildFromEnv(env).getReachableUrl(
        ServerConfig.readRequired(env, 'IMMICH_SERVER_URL'),
      ),
      ServerConfig.readRequired(env, 'IMMICH_API_KEY'),
      ServerConfig.readPixelBudget(env),
      ServerConfig.readMistral(env),
    )
  }

  private static readRequired(env: Env, name: string): string {
    const value = env[name]?.trim()
    if (value) return value
    throw new Error(`${name} is missing. Copy .env.example to .env and fill it in.`)
  }

  private static readPixelBudget(env: Env): number {
    const setting = env.FULL_SIZE_MEMORY_GB?.trim() || DEFAULT_FULL_SIZE_MEMORY_GB
    const gigabytes = Number(setting)
    if (Number.isFinite(gigabytes) && gigabytes > 0) {
      return Math.floor((gigabytes * BYTES_PER_GB) / BYTES_PER_PIXEL)
    }
    throw new Error(
      `FULL_SIZE_MEMORY_GB is "${setting}". It takes a number of gigabytes above zero, such as 1.6.`,
    )
  }

  private static readMistral(env: Env): MistralSettings | null {
    const apiKey = env.MISTRAL_API_KEY?.trim()
    if (!apiKey) return null
    return new MistralSettings(apiKey, env.MISTRAL_MODEL?.trim() || DEFAULT_MISTRAL_MODEL)
  }
}
