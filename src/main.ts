import { PAGE_PORT, ServerConfig, WEEKLY_PICKS_PATH } from './culling/server'
import { CullingServerFactory } from './culling/wiring'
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

const config = readConfig()
const hosting = Hosting.buildFromEnv(process.env)
const server = CullingServerFactory.build(config, hosting, REPO_ROOT, console)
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
