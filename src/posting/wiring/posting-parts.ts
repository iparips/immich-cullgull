import type { Logger } from '../../shared/server'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import type { PostingConfig } from '../server'
import type { SqlDatabase } from '../store'

export interface PostingParts {
  config: PostingConfig
  database: SqlDatabase
  repoRoot: string
  fetchFn: FetchFn
  logger: Logger
}
