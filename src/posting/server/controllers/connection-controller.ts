import { BadRequest, type Logger } from '../../../shared/server'
import type { AccountConnector, AccountStatusReader, SignInRepository } from '../../accounts'
import type { QueueSwitch } from '../../queue'
import type { ConnectionView } from '../../wire/models/connection-view'
import type { PostingRoute } from './posting-route'

const NO_CONTENT = 204
const SEE_OTHER = 303

export interface AfterSignIn {
  logger: Logger
  queueSwitch: QueueSwitch
}

/**
 * Answers requests to connect the account, and tells the page about it.
 *
 * Externals:
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 */
export class ConnectionController {
  readonly routes: readonly PostingRoute[] = [
    { method: 'GET', path: /^\/api\/connection$/, answerFn: () => this.readConnection() },
    { method: 'POST', path: /^\/api\/sign-in$/, answerFn: (request) => this.startSignIn(request) },
    { method: 'GET', path: /^\/api\/sign-in\/approval$/, answerFn: () => this.sendToApproval() },
    {
      method: 'GET',
      path: /^\/pixelfed\/callback$/,
      answerFn: (request) => this.finishSignIn(request),
    },
  ]

  constructor(
    private readonly connector: AccountConnector,
    private readonly statusReader: AccountStatusReader,
    private readonly signIns: SignInRepository,
    private readonly after: AfterSignIn,
  ) {}

  private async readConnection(): Promise<Response> {
    return Response.json((await this.statusReader.read()) satisfies ConnectionView)
  }

  private async startSignIn(request: Request): Promise<Response> {
    const body = (await request.json().catch(() => null)) as { server?: unknown } | null
    if (typeof body?.server !== 'string') throw new BadRequest('The request names no server.')
    await this.connector.start(body.server)
    return new Response(null, { status: NO_CONTENT })
  }

  /** The page goes here to leave for the server, since only this side knows the address. */
  private sendToApproval(): Promise<Response> {
    return Promise.resolve(ConnectionController.buildRedirect(this.signIns.getApprovalUrl() ?? '/'))
  }

  private async finishSignIn(request: Request): Promise<Response> {
    const account = await this.connector.finish(new URL(request.url).searchParams)
    if (account !== null) this.handleConnected(account.id)
    return ConnectionController.buildRedirect('/')
  }

  private handleConnected(accountId: string): void {
    this.after.logger.info(`Pixelfed connected: account ${accountId}`)
    this.after.queueSwitch.handleSignIn()
  }

  private static buildRedirect(location: string): Response {
    return new Response(null, { status: SEE_OTHER, headers: { location } })
  }
}
