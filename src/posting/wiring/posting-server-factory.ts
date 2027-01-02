import { type Logger, RequestGuard, StaticFiles } from '../../shared/server'
import {
  AccountConnector,
  AccountRepository,
  AccountStatusReader,
  AppRepository,
  type PixelfedClients,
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
import {
  AlbumPhotoRoutes,
  ConnectionRoutes,
  GroupingRoutes,
  HistoryPhotoRoutes,
  PhotoRoutes,
  type PostingConfig,
  PostingRoutes,
  PostingServer,
  PostRoutes,
  type PostServices,
  PublishRoutes,
} from '../server'
import { PostingSchema } from '../store'
import { PostServicesFactory } from './post-services-factory'
import type { PostingParts } from './posting-parts'
import type { PostingSide } from './posting-side'

interface ConnectorParts {
  clients: PixelfedClients
  apps: AppRepository
  accounts: AccountRepository
}

/**
 * Builds the Posts page's server and the checker of unknown posts with all they need, and brings the database up to date.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 * - Built page files: reads
 */
export class PostingServerFactory {
  /** Runs PostingSchema.migrate first. */
  static build(parts: PostingParts): PostingSide {
    const { config, database, repoRoot, fetchFn, logger } = parts
    PostingSchema.migrate(database)
    const cipher = new TokenCipher(`${repoRoot}/secrets/posting.key`)
    const accounts = new AccountRepository(database, cipher)
    const sender = new PixelfedRequestSender(fetchFn)
    const clients = PostingServerFactory.buildClients(config, sender)
    const connector = { clients, apps: new AppRepository(database, cipher), accounts }
    const services = PostServicesFactory.build(parts, accounts, sender)
    const routes = [
      ...PostingServerFactory.buildConnectionRoutes(connector, logger).routes,
      ...PostingServerFactory.buildPostRoutes(services),
    ]
    const guard = new RequestGuard([config.host], 'the Posts page')
    const files = new StaticFiles(`${repoRoot}/dist/posting`)
    const server = new PostingServer(guard, new PostingRoutes(routes), files, logger)
    return { server, checker: services.checker }
  }

  private static buildConnectionRoutes(
    { clients, apps, accounts }: ConnectorParts,
    logger: Logger,
  ): ConnectionRoutes {
    const signIns = new SignInRepository(Date.now)
    const connector = new AccountConnector(clients, apps, accounts, signIns)
    const statusReader = new AccountStatusReader(accounts, signIns, Date.now)
    return new ConnectionRoutes(connector, statusReader, signIns, logger)
  }

  private static buildPostRoutes(services: PostServices) {
    return [
      new PostRoutes(services),
      new GroupingRoutes(services),
      new PhotoRoutes(services),
      new AlbumPhotoRoutes(services),
      new PublishRoutes(services),
      new HistoryPhotoRoutes(services),
    ].flatMap(({ routes }) => routes)
  }

  private static buildClients(
    config: PostingConfig,
    sender: PixelfedRequestSender,
  ): PixelfedClients {
    const callbackUrl = `http://${config.host}/pixelfed/callback`
    return {
      registrar: new AppRegistrar(sender, callbackUrl),
      signIn: new SignInClient(sender, callbackUrl, Date.now),
      accounts: new AccountReader(sender),
      limits: new LimitsReader(sender),
    }
  }
}
