import type { Env } from '../server'

const DEFAULT_MISTRAL_MODEL = 'deepseek-v4-1-flash-1017'

export class MistralSettings {
  constructor(
    readonly apiKey: string,
    readonly model: string,
  ) {}

  /** From MISTRAL_API_KEY and MISTRAL_MODEL. Null without a key. */
  static buildFromEnv(env: Env): MistralSettings | null {
    const apiKey = env.MISTRAL_API_KEY?.trim()
    if (!apiKey) return null
    return new MistralSettings(apiKey, env.MISTRAL_MODEL?.trim() || DEFAULT_MISTRAL_MODEL)
  }
}
