import { ImmichRequestSender } from '../../shared/immich'
import { type Hosting, type Logger, RequestGuard, StaticFiles } from '../../shared/server'
import { ApiRoutes, PAGE_PORT, PageFileReader, PageServer, type ServerConfig } from '../server'
import { CullingServicesFactory } from './culling-services-factory'

/**
 * Builds the culling page's server with all it needs.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - State folder: reads, writes
 * - Built page files: reads
 */
export class CullingServerFactory {
  static build(
    config: ServerConfig,
    hosting: Hosting,
    repoRoot: string,
    logger: Logger,
  ): PageServer {
    const sender = new ImmichRequestSender(config.immichUrl, config.apiKey, fetch)
    const ownHosts = [`localhost:${PAGE_PORT}`, `127.0.0.1:${PAGE_PORT}`, ...hosting.extraHosts]
    return new PageServer(
      new RequestGuard(ownHosts, 'the culling page'),
      new ApiRoutes(CullingServicesFactory.build(sender, config, repoRoot)),
      new PageFileReader(new StaticFiles(`${repoRoot}/dist/culling`)),
      logger,
    )
  }
}
