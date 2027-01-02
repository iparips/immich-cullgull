import { ImmichError } from '../../shared/immich'
import { BadRequest, type Logger, type RequestGuard, type StaticFiles } from '../../shared/server'
import { PostingRefusal } from '../models/posting-refusal'
import { PixelfedError } from '../pixelfed'
import type { PostingRouter } from './controllers/posting-router'

/** As nginx answers it. Nobody reads the answer. */
const CLIENT_CLOSED_REQUEST = 499

/**
 * Answers every request to the Posts page. Logs no error's message, since it can hold the words a
 * server sent.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 * - Built page files: reads
 */
export class PostingServer {
  constructor(
    private readonly guard: RequestGuard,
    private readonly router: PostingRouter,
    private readonly files: StaticFiles,
    private readonly logger: Logger,
  ) {}

  async handle(request: Request): Promise<Response> {
    const reason = this.guard.findRefusalReason(request)
    if (reason !== null) return this.refuse(request, 403, reason)
    try {
      return (await this.router.handle(request)) ?? (await this.readFile(request))
    } catch (error) {
      return this.answerError(request, error)
    }
  }

  private async readFile(request: Request): Promise<Response> {
    const file = await this.files.read(new URL(request.url).pathname)
    return file ?? PostingServer.buildError(404, 'Not found.')
  }

  private answerError(request: Request, error: unknown): Response {
    if (request.signal.aborted) return new Response(null, { status: CLIENT_CLOSED_REQUEST })
    if (error instanceof BadRequest) return this.refuse(request, 400, error.message)
    if (error instanceof PostingRefusal) return this.refuse(request, 409, error.message)
    if (error instanceof ImmichError) return this.answerFailedCall(request, 'Immich', error)
    if (error instanceof PixelfedError) return this.answerFailedCall(request, 'Pixelfed', error)
    const name = error instanceof Error ? error.name : typeof error
    this.logger.error(`Unexpected error: ${PostingServer.describeCall(request)}, ${name}`)
    return PostingServer.buildError(500, 'Something went wrong. The server log names the error.')
  }

  private answerFailedCall(
    request: Request,
    system: string,
    { message, status }: ImmichError | PixelfedError,
  ): Response {
    const call = PostingServer.describeCall(request)
    this.logger.error(`${system} call failed: ${call}, status ${status}`)
    return PostingServer.buildError(502, message)
  }

  private refuse(request: Request, status: number, reason: string): Response {
    this.logger.warn(`Refused: ${PostingServer.describeCall(request)}, status ${status}`)
    return PostingServer.buildError(status, reason)
  }

  /** Without the query, which can hold a sign-in code. */
  private static describeCall({ method, url }: Request): string {
    return `${method} ${new URL(url).pathname}`
  }

  private static buildError(status: number, message: string): Response {
    return Response.json({ message }, { status })
  }
}
