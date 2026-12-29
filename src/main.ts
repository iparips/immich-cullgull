import { AlbumWriter, ArchiveRepository, AssetTrasher, FavouriteRepository } from './culling/immich'
import { AssetSearcher, ImageReader, ImmichRequestSender } from './shared/immich'
import type { MistralSettings } from './shared/mistral'
import { PhotoIdRepository } from './culling/photo-ids'
import {
  AlbumAdder,
  AlbumRemover,
  ApiRoutes,
  RecentAlbumRepository,
  type MarkRepository,
  MoveUndoer,
  PAGE_PORT,
  PageFileReader,
  PageServer,
  PhotoArchiver,
  PhotoTrasher,
  PhotoMover,
  ServerConfig,
  WEEKLY_PICKS_PATH,
} from './culling/server'
import { Hosting, RequestGuard, StaticFiles } from './shared/server'
import {
  AlbumReadersFactory,
  CropServiceFactory,
  MarkRepositoryFactory,
  WeeklyPicksReaderFactory,
} from './culling/wiring'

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

function buildMarkServices(sender: ImmichRequestSender, searcher: AssetSearcher) {
  const favouriteRepository = new FavouriteRepository(sender, searcher)
  const unpicked = new PhotoIdRepository(`${REPO_ROOT}/state/unpicked-favourites.txt`)
  const markRepository = MarkRepositoryFactory.build(
    sender,
    searcher,
    favouriteRepository,
    unpicked,
  )
  return { favouriteRepository, markRepository }
}

function buildMoveServices(
  photoTrasher: PhotoTrasher,
  markRepository: MarkRepository,
  sender: ImmichRequestSender,
  searcher: AssetSearcher,
) {
  const archiveRepository = new ArchiveRepository(sender, searcher)
  const photoArchiver = new PhotoArchiver(archiveRepository, markRepository)
  return {
    photoMover: new PhotoMover(photoTrasher, markRepository, archiveRepository, photoArchiver),
    moveUndoer: new MoveUndoer(photoTrasher, markRepository, photoArchiver),
  }
}

function buildAlbumAddServices(albumWriter: AlbumWriter) {
  const recentAlbumRepository = new RecentAlbumRepository(`${REPO_ROOT}/state/last-album.txt`)
  return {
    recentAlbumRepository,
    albumAdder: new AlbumAdder(albumWriter, recentAlbumRepository),
    albumRemover: new AlbumRemover(albumWriter),
  }
}

function buildImageServices(sender: ImmichRequestSender, mistral: MistralSettings | null) {
  const imageReader = new ImageReader(sender)
  const weeklyPicksReader = WeeklyPicksReaderFactory.build(mistral, imageReader, fetch)
  return { imageReader, weeklyPicksReader }
}

function buildRoutes(config: ServerConfig): ApiRoutes {
  const sender = new ImmichRequestSender(config.immichUrl, config.apiKey, fetch)
  const searcher = new AssetSearcher(sender)
  const albumReaders = AlbumReadersFactory.build(sender, searcher)
  const { favouriteRepository, markRepository } = buildMarkServices(sender, searcher)
  const assetTrasher = new AssetTrasher(sender)
  const photoTrasher = new PhotoTrasher(assetTrasher, albumReaders.albumReader)
  const lookedAtRepository = new PhotoIdRepository(`${REPO_ROOT}/state/looked-at.txt`)
  const shared = { ...albumReaders, markRepository, lookedAtRepository }
  return new ApiRoutes({
    ...shared,
    favouriteRepository,
    assetTrasher,
    ...buildImageServices(sender, config.mistral),
    cropService: CropServiceFactory.build(sender, shared),
    ...buildMoveServices(photoTrasher, markRepository, sender, searcher),
    fullSizePixelBudget: config.fullSizePixelBudget,
    ...buildAlbumAddServices(new AlbumWriter(sender)),
  })
}

const config = readConfig()
const hosting = Hosting.buildFromEnv(process.env)
const server = new PageServer(
  new RequestGuard(
    [`localhost:${PAGE_PORT}`, `127.0.0.1:${PAGE_PORT}`, ...hosting.extraHosts],
    'the culling page',
  ),
  buildRoutes(config),
  new PageFileReader(new StaticFiles(`${REPO_ROOT}/dist/culling`)),
  console,
)
Bun.serve({
  hostname: hosting.listenAddress,
  port: PAGE_PORT,
  idleTimeout: IDLE_TIMEOUT_SECONDS,
  fetch: (request, bunServer) => {
    // Reading many screenshots can outlast even the longest limit.
    if (new URL(request.url).pathname === WEEKLY_PICKS_PATH) bunServer.timeout(request, 0)
    return server.handle(request)
  },
})
console.info(`Culling page at http://localhost:${PAGE_PORT}, Immich at ${config.immichUrl}`)
