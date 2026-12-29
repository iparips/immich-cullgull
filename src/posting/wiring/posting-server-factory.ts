import { type Logger, RequestGuard, StaticFiles } from '../../shared/server'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import {
  AccountConnector,
  AccountRepository,
  AccountStatusReader,
  AppRepository,
  SignInRepository,
} from '../accounts'
import {
  AccountReader,
  AppRegistrar,
  LimitsReader,
  PixelfedRequestSender,
  SignInClient,
} from '../pixelfed'
import { TokenCipher } from '../secrets'
import { ConnectionRoutes, type PostingConfig, PostingRoutes, PostingServer } from '../server'
import { PostingSchema, type SqlDatabase } from '../store'

export interface PostingParts {
  config: PostingConfig
  database: SqlDatabase
  repoRoot: string
  fetchFn: FetchFn
  logger: Logger
}

export class PostingServerFactory {
  /** Runs PostingSchema.migrate first. */
  static build(parts: PostingParts): PostingServer {
    PostingSchema.migrate(parts.database)
    return new PostingServer(
      new RequestGuard([parts.config.host], 'the Posts page'),
      new PostingRoutes(PostingServerFactory.buildConnectionRoutes(parts).routes),
      new StaticFiles(`${parts.repoRoot}/dist/posting`),
      parts.logger,
    )
  }

  private static buildConnectionRoutes(parts: PostingParts): ConnectionRoutes {
    const { config, database, repoRoot, fetchFn, logger } = parts
    const cipher = new TokenCipher(`${repoRoot}/secrets/posting.key`)
    const accounts = new AccountRepository(database, cipher)
    const signIns = new SignInRepository(Date.now)
    const connector = new AccountConnector(
      PostingServerFactory.buildClients(config, fetchFn),
      new AppRepository(database, cipher),
      accounts,
      signIns,
    )
    const statusReader = new AccountStatusReader(accounts, signIns, Date.now)
    return new ConnectionRoutes(connector, statusReader, signIns, logger)
  }

  private static buildClients(config: PostingConfig, fetchFn: FetchFn) {
    const sender = new PixelfedRequestSender(fetchFn)
    const callbackUrl = `http://${config.host}/pixelfed/callback`
    return {
      registrar: new AppRegistrar(sender, callbackUrl),
      signIn: new SignInClient(sender, callbackUrl, Date.now),
      accounts: new AccountReader(sender),
      limits: new LimitsReader(sender),
    }
  }
}
