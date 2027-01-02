import { PostingRefusal } from '../models/posting-refusal'
import {
  type AccountReader,
  type AppRegistrar,
  type LimitsReader,
  PixelfedError,
  PixelfedRefusal,
  ServerAddress,
  type SignInClient,
} from '../pixelfed'
import type { PixelfedApp } from '../pixelfed/models/pixelfed-app'
import { PixelfedSession } from '../pixelfed/models/pixelfed-session'
import type { AccountRepository } from './account-repository'
import type { AppRepository } from './app-repository'
import type { PixelfedAccount } from './models/pixelfed-account'
import { SignInMessages } from './sign-in-messages'
import type { SignInRepository } from './sign-in-repository'

export interface PixelfedClients {
  registrar: AppRegistrar
  signIn: SignInClient
  accounts: AccountReader
  limits: LimitsReader
}

/**
 * Connects a Pixelfed account, from the typed address to the saved access.
 *
 * Externals:
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 */
export class AccountConnector {
  constructor(
    private readonly clients: PixelfedClients,
    private readonly apps: AppRepository,
    private readonly accounts: AccountRepository,
    private readonly signIns: SignInRepository,
  ) {}

  /** Leaves the address to approve at in SignInRepository. Throws PostingRefusal or PixelfedError. */
  async start(typedServer: string): Promise<void> {
    const server = ServerAddress.parse(typedServer)
    if (server === null) throw new PostingRefusal(SignInMessages.unusableAddress)
    await this.apps.requireKey()
    const app = await this.prepareApp(server)
    const state = this.signIns.begin(server)
    this.signIns.saveApprovalUrl(this.clients.signIn.buildAuthorizeUrl(app, state))
  }

  /** The connected account, or null after recording why not. */
  async finish(query: URLSearchParams): Promise<PixelfedAccount | null> {
    const server = this.signIns.take(query.get('state') ?? '')
    if (server === null) return this.fail(SignInMessages.notStartedHere)
    const code = query.get('code')
    if (code === null) return this.fail(SignInMessages.describeDenial(server))
    try {
      return await this.connect(server, code)
    } catch (error) {
      return this.fail(AccountConnector.describeFailure(server, error))
    }
  }

  /** Registers again only when the server accepted the stored app before, and so has dropped it since. */
  private async prepareApp(server: string): Promise<PixelfedApp> {
    const app = await this.apps.find(server)
    if (app === null) return this.acceptApp(await this.registerApp(server))
    if (!app.wasAccepted) return this.acceptApp(app)
    const refusal = await this.clients.registrar.findRefusal(app)
    return refusal === null ? app : this.acceptApp(await this.registerApp(server))
  }

  /** Saved before it is tested, so that an app held for review is there once it is approved. */
  private async registerApp(server: string): Promise<PixelfedApp> {
    const app = await this.clients.registrar.register(server).catch((error: unknown) => {
      if (!(error instanceof PixelfedRefusal)) throw error
      throw new PostingRefusal(SignInMessages.describeRefusedApp(server, error))
    })
    await this.apps.save(app)
    return app
  }

  /** A server refuses a held app and a deleted one alike, so one never accepted counts as held. */
  private async acceptApp(app: PixelfedApp): Promise<PixelfedApp> {
    const refusal = await this.clients.registrar.findRefusal(app)
    if (refusal !== null) {
      throw new PostingRefusal(SignInMessages.describeHeldApp(app.server, refusal))
    }
    const accepted = app.asAccepted()
    await this.apps.save(accepted)
    return accepted
  }

  /** Saves the account last, so that a sign-in that fails leaves the one before in place. */
  private async connect(server: string, code: string): Promise<PixelfedAccount> {
    await this.apps.requireKey()
    const app = await this.apps.find(server)
    if (app === null) throw new PostingRefusal(SignInMessages.notStartedHere)
    const { token, expiresAt } = await this.clients.signIn.exchangeCode(app, code)
    const profile = await this.clients.accounts.readProfile(new PixelfedSession(server, token))
    const limits = await this.clients.limits.readLimits(server)
    const account = { server, ...profile, expiresAt, limits }
    await this.accounts.save(account, token)
    return account
  }

  private fail(message: string): null {
    this.signIns.recordFailure(message)
    return null
  }

  private static describeFailure(server: string, error: unknown): string {
    if (error instanceof PixelfedError) return SignInMessages.describeUnfinished(server, error)
    if (error instanceof PostingRefusal) return error.message
    throw error
  }
}
