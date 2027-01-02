import { AccountRepository } from '../accounts'
import { DeliveryRepository } from '../deliveries'
import { LoosePhotoReader } from '../groups'
import { PostsViewReader } from '../posts-view'
import { TagPattern } from '../rules'
import { TokenCipher } from '../secrets'
import type { SqlDatabase } from '../store'
import { aKeyFile } from './a-key-file'
import { aPixelfedAccount } from './a-pixelfed-account'
import { buildGroupStores } from './group-stores'

/** The real reader over that database, with the account of aPixelfedAccount connected. */
export async function aViewReader(database: SqlDatabase): Promise<PostsViewReader> {
  const accounts = new AccountRepository(database, new TokenCipher(await aKeyFile()))
  await accounts.save(aPixelfedAccount(), 'a-token')
  const stores = {
    ...buildGroupStores(database),
    deliveries: new DeliveryRepository(database, Date.now),
  }
  const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries)
  return new PostsViewReader(accounts, stores, new TagPattern(), loosePhotos)
}
