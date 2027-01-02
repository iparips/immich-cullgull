import { AccountRepository } from '../accounts'
import { LoosePhotoReader } from '../groups'
import { PostsViewReader, type ViewStores } from '../posts-view'
import { TagPattern } from '../rules'
import { TokenCipher } from '../secrets'
import type { SqlDatabase } from '../store'
import { aKeyFile } from './a-key-file'
import { aPixelfedAccount } from './a-pixelfed-account'
import { buildViewStores } from './view-stores'

/** The real reader over those stores, with the account of aPixelfedAccount connected. */
export async function aConnectedReader(database: SqlDatabase, stores: ViewStores) {
  const accounts = new AccountRepository(database, new TokenCipher(await aKeyFile()))
  await accounts.save(aPixelfedAccount(), 'a-token')
  const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries)
  const viewReader = new PostsViewReader(accounts, stores, new TagPattern(), loosePhotos)
  return { accounts, viewReader }
}

/** The same, over stores of its own. */
export async function aViewReader(database: SqlDatabase): Promise<PostsViewReader> {
  const { viewReader } = await aConnectedReader(database, buildViewStores(database))
  return viewReader
}
