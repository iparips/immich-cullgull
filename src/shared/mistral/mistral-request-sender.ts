import type { FetchFn } from '../wire/models/fetch-fn'
import type { JsonQuestion, QuestionContent } from './json-question'
import { JsonText } from './json-text'
import { MistralAnswer } from './mistral-answer'
import { MistralError } from './mistral-error'
import type { MistralSettings } from './mistral-settings'

const CHAT_URL = 'https://api.mistral.ai/v1/chat/completions'
const UNAUTHORISED = 401
const PASSING_STATUSES = [429, 500, 502, 503, 504]
const RETRY_WAITS_MS = [2_000, 8_000]
const LONGEST_MESSAGE = 200

/**
 * Asks Mistral a question and returns its answer as JSON, trying again when it is busy. The only
 * class holding the Mistral API key.
 *
 * Externals:
 * - Mistral API: reads
 */
export class MistralRequestSender {
  constructor(
    private readonly settings: MistralSettings,
    private readonly fetchFn: FetchFn,
  ) {}

  /** Null as from MistralAnswer.readJson. Throws MistralError when Mistral refuses or does not answer. */
  async askForJson(question: JsonQuestion, signal: AbortSignal): Promise<unknown> {
    const text = await this.post(this.buildBody(question), signal, RETRY_WAITS_MS)
    return MistralAnswer.readJson(JsonText.parse(text))
  }

  private buildBody({ instructions, content, schemaName, schema }: JsonQuestion): string {
    return JSON.stringify({
      model: this.settings.model,
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: MistralRequestSender.buildContent(content) },
      ],
      temperature: 0,
      response_format: {
        type: 'json_schema',
        json_schema: { name: schemaName, schema, strict: true },
      },
    })
  }

  private static buildContent(content: QuestionContent): string | object[] {
    if (!('imageUrl' in content)) return content.text
    const image = { type: 'image_url', image_url: content.imageUrl }
    return 'text' in content ? [{ type: 'text', text: content.text }, image] : [image]
  }

  private async post(
    body: string,
    signal: AbortSignal,
    [waitMs, ...laterWaitsMs]: readonly number[],
  ): Promise<string> {
    const { response, text } = await this.send(body, signal)
    if (response.ok) return text
    if (waitMs === undefined || !PASSING_STATUSES.includes(response.status)) {
      throw MistralRequestSender.buildError(response.status, text)
    }
    await MistralRequestSender.wait(waitMs, signal)
    return this.post(body, signal, laterWaitsMs)
  }

  private send(body: string, signal: AbortSignal): Promise<{ response: Response; text: string }> {
    const headers = {
      authorization: `Bearer ${this.settings.apiKey}`,
      'content-type': 'application/json',
    }
    return this.fetchText({ method: 'POST', headers, body, signal }).catch((error: unknown) => {
      if (signal.aborted) throw error
      throw new MistralError('Could not reach Mistral', null)
    })
  }

  private async fetchText(init: RequestInit): Promise<{ response: Response; text: string }> {
    const response = await this.fetchFn(CHAT_URL, init)
    return { response, text: await response.text() }
  }

  private static async wait(waitMs: number, signal: AbortSignal): Promise<void> {
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = setTimeout(resolve, waitMs)
    signal.addEventListener('abort', () => resolve(), { once: true })
    await promise
    clearTimeout(timer)
    signal.throwIfAborted()
  }

  // The detail field is left out, since it can repeat what was sent.
  private static buildError(status: number, text: string): MistralError {
    if (status === UNAUTHORISED) return new MistralError('Mistral rejected the API key', status)
    const { message } = (JsonText.parse(text) ?? {}) as { message?: unknown }
    const reason = typeof message === 'string' ? `: ${message.slice(0, LONGEST_MESSAGE)}` : '.'
    return new MistralError(`Mistral answered ${status}${reason}`, status)
  }
}
