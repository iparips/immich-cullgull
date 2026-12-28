import { JsonText } from './json-text'

interface ContentPart {
  type: string
  text?: string
}

interface ChatCompletion {
  choices?: { finish_reason: string; message?: { content?: string | ContentPart[] | null } }[]
}

/** What Mistral's chat completions answer with. */
export class MistralAnswer {
  /** Null when the answer was cut short or is not JSON. */
  static readJson(body: unknown): unknown {
    const choice = (body as ChatCompletion | null)?.choices?.[0]
    if (choice?.finish_reason !== 'stop') return null
    return JsonText.parse(MistralAnswer.joinText(choice.message?.content ?? ''))
  }

  // A model that reasons can send its thinking as parts of another type.
  private static joinText(content: string | ContentPart[]): string {
    if (typeof content === 'string') return content
    return content.map(({ type, text }) => (type === 'text' ? text : '')).join('')
  }
}
