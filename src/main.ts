import {
  AlbumReader,
  AssetSearcher,
  AssetTrasher,
  FavouriteReader,
  ImageReader,
  ImmichRequestSender,
  PickRepository,
} from './immich'
import { PhotoIdRepository } from './photo-ids'
import {
  ApiRoutes,
  KeeperRepository,
  PAGE_PORT,
  PageServer,
  RequestGuard,
  RestTrasher,
  ServerConfig,
  StaticFiles,
} from './server'

const REPO_ROOT = `${import.meta.dirname}/..`
// Bun's longest. Trashing a large album can outlast its default of 10 seconds.
const IDLE_TIMEOUT_SECONDS = 255

function readConfig(): ServerConfig {
  try {
    return ServerConfig.buildFromEnv(process.env)
  } catch (error) {
    console.error((error as Error).message)
    process.exit(1)
  }
}

function buildRoutes(config: ServerConfig): ApiRoutes {
  const sender = new ImmichRequestSender(config.immichUrl, config.apiKey, fetch)
  const searcher = new AssetSearcher(sender)
  const albumReader = new AlbumReader(sender, searcher)
  const keeperRepository = new KeeperRepository(
    new PickRepository(sender, searcher),
    new FavouriteReader(sender, searcher),
    new PhotoIdRepository(`${REPO_ROOT}/state/unpicked-favourites.txt`),
  )
  const assetTrasher = new AssetTrasher(sender)
  return new ApiRoutes({
    albumReader,
    keeperRepository,
    assetTrasher,
    imageReader: new ImageReader(sender),
    lookedAtRepository: new PhotoIdRepository(`${REPO_ROOT}/state/looked-at.txt`),
    restTrasher: new RestTrasher(assetTrasher, albumReader, keeperRepository),
    fullSizePixelBudget: config.fullSizePixelBudget,
  })
}

const config = readConfig()
const server = new PageServer(
  new RequestGuard(PAGE_PORT),
  buildRoutes(config),
  new StaticFiles(`${REPO_ROOT}/dist`),
  console,
)
Bun.serve({
  hostname: '127.0.0.1',
  port: PAGE_PORT,
  idleTimeout: IDLE_TIMEOUT_SECONDS,
  fetch: (request) => server.handle(request),
})
console.info(`Culling page at http://localhost:${PAGE_PORT}, Immich at ${config.immichUrl}`)
