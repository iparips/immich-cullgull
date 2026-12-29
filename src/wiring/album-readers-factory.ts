import {
  AddableAlbumReader,
  AlbumReader,
  type AssetSearcher,
  type ImmichRequestSender,
  OtherAlbumsReader,
} from '../immich'

export interface AlbumReaders {
  albumReader: AlbumReader
  addableAlbumReader: AddableAlbumReader
  otherAlbumsReader: OtherAlbumsReader
}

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
