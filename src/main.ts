import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import { PAGE_PORT, ServerConfig, WEEKLY_PICKS_PATH } from './culling/server'
import { CullingServerFactory } from './culling/wiring'
import { PostingConfig } from './posting/server'
import { PostingServerFactory, type PostingSide } from './posting/wiring'
import { Hosting } from './shared/server'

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

/** Null when it cannot start, say because its database is damaged. Culling then runs alone. */
function buildPostingSide(config: PostingConfig): PostingSide | null {
  try {
    const folder = `${REPO_ROOT}/state/posting`
    mkdirSync(folder, { recursive: true })
    const database = new Database(`${folder}/posting.sqlite`)
    const parts = { config, database, repoRoot: REPO_ROOT, fetchFn: fetch, logger: console }
    const side = PostingServerFactory.build(parts)
    console.info(`Posts page at http://${config.host}`)
    return side
  } catch (error) {
    console.error(`Posts page did not start: ${(error as Error).name}`)
    return null
  }
}

const config = readConfig()
const hosting = Hosting.buildFromEnv(process.env)
const server = CullingServerFactory.build(config, hosting, REPO_ROOT, console)
const postingConfig = PostingConfig.buildFromEnv(process.env, PAGE_PORT)
const postingSide = postingConfig && buildPostingSide(postingConfig)
const isForPostsPage = (request: Request) => request.headers.get('host') === postingConfig?.host
Bun.serve({
  hostname: hosting.listenAddress,
  port: PAGE_PORT,
  idleTimeout: IDLE_TIMEOUT_SECONDS,
  fetch: (request, bunServer) => {
    if (postingSide && isForPostsPage(request)) return postingSide.server.handle(request)
    // Reading many screenshots can outlast even the longest limit.
    if (new URL(request.url).pathname === WEEKLY_PICKS_PATH) bunServer.timeout(request, 0)
    return server.handle(request)
  },
})
// Only the copy of Cullgull that got the port may touch the posts cut off by the last stop.
postingSide?.drafter.recover()
void postingSide?.checker.recover()
console.info(`Culling page at http://localhost:${PAGE_PORT}, Immich at ${config.immichUrl}`)
