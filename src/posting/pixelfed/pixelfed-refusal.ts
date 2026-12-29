import { PixelfedError } from './pixelfed-error'
import { ServerAddress } from './server-address'

const LONGEST_MESSAGE = 200
const ONE_WORD = /^\S+$/

interface RefusalAnswer {
  error?: unknown
  error_description?: unknown
  message?: unknown
}

/** The server understood the request and said no, where a plain PixelfedError has no such answer. */
export class PixelfedRefusal extends PixelfedError {
  static build(server: string, status: number, answer: RefusalAnswer): PixelfedRefusal {
    const error = PixelfedRefusal.readText(answer.error)
    const code = error !== null && ONE_WORD.test(error) ? error : null
    const sentence = code === null ? error : null
    const words =
      PixelfedRefusal.readText(answer.error_description) ??
      PixelfedRefusal.readText(answer.message) ??
      sentence
    const message = `${ServerAddress.getHost(server)} answered ${status}.`
    return new PixelfedRefusal(message, status, code, words?.slice(0, LONGEST_MESSAGE) ?? null)
  }

  private static readText(field: unknown): string | null {
    return typeof field === 'string' && field.trim() !== '' ? field.trim() : null
  }
}
