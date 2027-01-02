import { AddableAlbumReader, OtherAlbumsReader } from '../immich'
import { AlbumReader, type AssetSearcher, type ImmichRequestSender } from '../../shared/immich'

export interface AlbumReaders {
  albumReader: AlbumReader
  addableAlbumReader: AddableAlbumReader
  otherAlbumsReader: OtherAlbumsReader
}

/**
 * Builds what reads albums from Immich.
 *
 * Externals:
 * - Immich API: reads
 */
export class AlbumReadersFactory {
  static build(sender: ImmichRequestSender, searcher: AssetSearcher): AlbumReaders {
    const albumReader = new AlbumReader(sender, searcher)
    return {
      albumReader,
      addableAlbumReader: new AddableAlbumReader(sender),
      otherAlbumsReader: new OtherAlbumsReader(albumReader, searcher),
    }
  }
}
