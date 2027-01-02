import { RequestGuard, StaticFiles } from '../../shared/server'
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
import type { SchedulePulse } from '../schedule'
import { TokenCipher } from '../secrets'
import {
  type AfterSignIn,
  AlbumPhotoController,
  ConnectionController,
  GroupingController,
  HistoryPhotoController,
  PhotoController,
  type PostingConfig,
  PostingRouter,
  PostingServer,
  PostingTimesController,
  PostController,
  type PostServices,
  PublishController,
  QueueController,
  SettingsController,
  SuggestionController,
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
 * Builds the Posts page's server and the schedule with all they need, and brings the database up to
 * date.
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
    const { services, pulse } = PostServicesFactory.build(parts, accounts, sender)
    const routes = [
      ...PostingServerFactory.buildConnectionController(connector, services).routes,
      ...PostingServerFactory.buildPostRoutes(services),
    ]
    const guard = new RequestGuard([config.host], 'the Posts page')
    const files = new StaticFiles(`${repoRoot}/dist/posting`)
    const server = new PostingServer(guard, new PostingRouter(routes), files, logger)
    return { server, startFn: () => PostingServerFactory.start(services, pulse) }
  }

  /** The writing cut off by the last stop goes first, before any request can start to write. */
  private static start({ drafter, checker }: PostServices, pulse: SchedulePulse): Promise<void> {
    drafter.recover()
    return checker.recover().then(() => pulse.start())
  }

  private static buildConnectionController(
    { clients, apps, accounts }: ConnectorParts,
    after: AfterSignIn,
  ): ConnectionController {
    const signIns = new SignInRepository(Date.now)
    const connector = new AccountConnector(clients, apps, accounts, signIns)
    const statusReader = new AccountStatusReader(accounts, signIns, Date.now)
    return new ConnectionController(connector, statusReader, signIns, after)
  }

  private static buildPostRoutes(services: PostServices) {
    return [
      new PostController(services),
      new GroupingController(services),
      new PhotoController(services),
      new AlbumPhotoController(services),
      new PublishController(services),
      new HistoryPhotoController(services),
      new SuggestionController(services),
      new SettingsController(services),
      new QueueController(services),
      new PostingTimesController(services),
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
