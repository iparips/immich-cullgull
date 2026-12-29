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
    const app = (await this.findKnownApp(server)) ?? (await this.registerApp(server))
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

  /** Null when no app is stored, or its server refuses it. */
  private async findKnownApp(server: string): Promise<PixelfedApp | null> {
    const app = await this.apps.find(server)
    if (app === null) return null
    return (await this.clients.registrar.findRefusal(app)) === null ? app : null
  }

  /** Saved before it is tested, so that an app held for review is there once it is approved. */
  private async registerApp(server: string): Promise<PixelfedApp> {
    const app = await this.clients.registrar.register(server).catch((error: unknown) => {
      if (!(error instanceof PixelfedRefusal)) throw error
      throw new PostingRefusal(SignInMessages.describeRefusedApp(server, error))
    })
    await this.apps.save(app)
    const refusal = await this.clients.registrar.findRefusal(app)
    if (refusal === null) return app
    throw new PostingRefusal(SignInMessages.describeHeldApp(server, refusal))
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
