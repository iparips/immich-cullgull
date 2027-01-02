import { ImmichError } from '../../shared/immich'
import { MistralError } from '../../shared/mistral'
import type { ApiRouter } from './controllers/api-router'
import type { PageFileReader } from './page-file-reader'
import { AnswerLogger } from './answer-logger'
import type { Logger, RequestGuard } from '../../shared/server'
import { CropRefusal } from './crops/crop-refusal'
import { MoveRefusal } from './moves/move-refusal'

const CLIENT_CLOSED_REQUEST = 499

/**
 * Answers every request to the culling page. Everything the server logs, bar its start, is logged
 * here or by its AnswerLogger.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - State folder: reads, writes
 * - Built page files: reads
 */
export class PageServer {
  private readonly answerLogger: AnswerLogger

  constructor(
    private readonly guard: RequestGuard,
    private readonly router: ApiRouter,
    private readonly files: PageFileReader,
    private readonly logger: Logger,
  ) {
    this.answerLogger = new AnswerLogger(logger)
  }

  async handle(request: Request): Promise<Response> {
    const refusal = this.guard.findRefusalReason(request)
    if (refusal !== null) return this.refuse(request, 403, refusal)
    try {
      return await this.answer(request)
    } catch (error) {
      return this.answerError(request, error)
    }
  }

  private async answer(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    const answer = await this.router.handle(request)
    if (!answer) {
      return (await this.files.read(pathname)) ?? PageServer.buildError(404, 'Not found.')
    }
    await this.answerLogger.log(request, answer)
    return answer
  }

  private answerError(request: Request, error: unknown): Response {
    if (request.signal.aborted) return new Response(null, { status: CLIENT_CLOSED_REQUEST })
    if (error instanceof MoveRefusal || error instanceof CropRefusal) {
      return this.refuse(request, 409, error.message)
    }
    if (error instanceof ImmichError) {
      const call = PageServer.describeCall(request)
      this.logger.error(`Immich call failed: ${call}, status ${error.status}: ${error.message}`)
      return PageServer.buildError(502, error.message)
    }
    if (error instanceof MistralError) {
      const call = PageServer.describeCall(request)
      this.logger.error(`Mistral call failed: ${call}, status ${error.status}: ${error.message}`)
      return PageServer.buildError(502, error.message)
    }
    this.logger.error(`Unexpected error: ${PageServer.describeCall(request)}`, error)
    return PageServer.buildError(500, 'Something went wrong. The server log has the details.')
  }

  private refuse(request: Request, status: number, reason: string): Response {
    this.logger.warn(`Refused: ${PageServer.describeCall(request)}, ${reason}`)
    return PageServer.buildError(status, reason)
  }

  private static describeCall(request: Request): string {
    return `${request.method} ${new URL(request.url).pathname}`
  }

  private static buildError(status: number, message: string): Response {
    return Response.json({ message }, { status })
  }
}
