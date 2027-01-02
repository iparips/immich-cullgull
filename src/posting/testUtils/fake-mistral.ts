import type { FetchFn } from '../../shared/wire/models/fetch-fn'

interface ChatBody {
  messages: { content: string | { type: string; text?: string; image_url?: string }[] }[]
  response_format: { json_schema: { name: string } }
}

/** One question as Mistral got it. */
interface SentQuestion {
  schemaName: string
  facts: Record<string, unknown>
  imageUrl: string | null
}

function readQuestion({ messages, response_format }: ChatBody): SentQuestion {
  const { content } = messages[1]
  const parts = typeof content === 'string' ? [{ type: 'text', text: content }] : content
  const text = parts.find(({ type }) => type === 'text')?.text ?? '{}'
  const image = parts.find(({ type }) => type === 'image_url')
  return {
    schemaName: response_format.json_schema.name,
    facts: JSON.parse(text) as Record<string, unknown>,
    imageUrl: (image as { image_url?: string } | undefined)?.image_url ?? null,
  }
}

function buildAnswer(schemaName: string, number: number, status: number): Response {
  if (status !== 200) return Response.json({ message: 'No.' }, { status })
  const answer =
    schemaName === 'caption'
      ? { caption: `Caption ${number}`, hashtags: ['tram'] }
      : { altText: `Alt text ${number}` }
  const message = { content: JSON.stringify(answer) }
  return Response.json({ choices: [{ finish_reason: 'stop', message }] })
}

/** Answers the nth question with Alt text n, or with Caption n and #tram. */
export function aFakeMistral() {
  const questions: SentQuestion[] = []
  const statuses = new Map<number, number>()
  const held = new Map<number, { arriveFn: () => void; released: Promise<void> }>()
  const fetchFn: FetchFn = async (_, init) => {
    const question = readQuestion(JSON.parse(init.body as string) as ChatBody)
    const number = questions.push(question)
    held.get(number)?.arriveFn()
    await held.get(number)?.released
    return buildAnswer(question.schemaName, number, statuses.get(number) ?? 200)
  }
  /** Keeps the answer to that question back until releaseFn is called. */
  const hold = (number: number) => {
    const arrival = Promise.withResolvers<void>()
    const release = Promise.withResolvers<void>()
    held.set(number, { arriveFn: arrival.resolve, released: release.promise })
    return { arrived: arrival.promise, releaseFn: release.resolve }
  }
  return { fetchFn, questions, statuses, hold }
}
