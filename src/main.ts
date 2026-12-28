import {
  AlbumReader,
  ArchiveRepository,
  AssetSearcher,
  AssetTrasher,
  FavouriteRepository,
  ImageReader,
  ImmichRequestSender,
  TagRepository,
} from './immich'
import { MistralRequestSender, type MistralSettings } from './mistral'
import { PhotoIdRepository } from './photo-ids'
import {
  ApiRoutes,
  FavouritePickRepository,
  MarkRepository,
  MoveUndoer,
  PAGE_PORT,
  PageServer,
  PhotoArchiver,
  PhotoTrasher,
  RequestGuard,
  PhotoMover,
  ServerConfig,
  StaticFiles,
  WEEKLY_PICKS_PATH,
  PickMerger,
  ScreenshotReader,
  WeeklyPicksReader,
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

function buildMarkRepository(
  sender: ImmichRequestSender,
  searcher: AssetSearcher,
  favouriteRepository: FavouriteRepository,
): MarkRepository {
  return new MarkRepository(
    new TagRepository(sender, searcher, 'pick'),
    new TagRepository(sender, searcher, 'to-be-deleted'),
    new FavouritePickRepository(
      favouriteRepository,
      new PhotoIdRepository(`${REPO_ROOT}/state/unpicked-favourites.txt`),
    ),
    new TagRepository(sender, searcher, 'to-be-archived'),
  )
}

function buildMoveServices(
  photoTrasher: PhotoTrasher,
  markRepository: MarkRepository,
  archiveRepository: ArchiveRepository,
) {
  const photoArchiver = new PhotoArchiver(archiveRepository, markRepository)
  return {
    photoMover: new PhotoMover(photoTrasher, markRepository, archiveRepository, photoArchiver),
    moveUndoer: new MoveUndoer(photoTrasher, markRepository, photoArchiver),
  }
}

function buildWeeklyPicksReader(
  settings: MistralSettings | null,
  imageReader: ImageReader,
): WeeklyPicksReader | null {
  if (!settings) return null
  const sender = new MistralRequestSender(settings, fetch)
  return new WeeklyPicksReader(new ScreenshotReader(imageReader, sender), new PickMerger(sender))
}

function buildImageServices(sender: ImmichRequestSender, mistral: MistralSettings | null) {
  const imageReader = new ImageReader(sender)
  return { imageReader, weeklyPicksReader: buildWeeklyPicksReader(mistral, imageReader) }
}

function buildRoutes(config: ServerConfig): ApiRoutes {
  const sender = new ImmichRequestSender(config.immichUrl, config.apiKey, fetch)
  const searcher = new AssetSearcher(sender)
  const albumReader = new AlbumReader(sender, searcher)
  const favouriteRepository = new FavouriteRepository(sender, searcher)
  const markRepository = buildMarkRepository(sender, searcher, favouriteRepository)
  const archiveRepository = new ArchiveRepository(sender, searcher)
  const assetTrasher = new AssetTrasher(sender)
  const photoTrasher = new PhotoTrasher(assetTrasher, albumReader)
  return new ApiRoutes({
    albumReader,
    markRepository,
    assetTrasher,
    ...buildImageServices(sender, config.mistral),
    lookedAtRepository: new PhotoIdRepository(`${REPO_ROOT}/state/looked-at.txt`),
    ...buildMoveServices(photoTrasher, markRepository, archiveRepository),
    fullSizePixelBudget: config.fullSizePixelBudget,
    favouriteRepository,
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
  fetch: (request, bunServer) => {
    // Reading many screenshots can outlast even the longest limit.
    if (new URL(request.url).pathname === WEEKLY_PICKS_PATH) bunServer.timeout(request, 0)
    return server.handle(request)
  },
})
console.info(`Culling page at http://localhost:${PAGE_PORT}, Immich at ${config.immichUrl}`)
