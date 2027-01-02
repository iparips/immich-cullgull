/*
 * AddableAlbumReader, AlbumWriter --> shared/immich.ImmichRequestSender --> [Immich API]
 * AssetReader, AssetUploader, AssetTrasher --> shared/immich.ImmichRequestSender --> [Immich API]
 * EditRepository --> shared/immich.ImmichRequestSender --> [Immich API]
 * ArchiveRepository, FavouriteRepository
 *   +--> shared/immich.ImmichRequestSender --> [Immich API]
 *   +--> shared/immich.AssetSearcher --> [Immich API]
 * OtherAlbumsReader --> shared/immich.AlbumReader, shared/immich.AssetSearcher --> [Immich API]
 * WholePictureReader --> shared/immich.ImageReader --> [Immich API]
 */
export { AddableAlbumReader } from './albums/addable-album-reader'
export { AlbumWriter, type PhotoAnswer } from './albums/album-writer'
export { OtherAlbumsReader } from './albums/other-albums-reader'
export { AssetReader } from './assets/asset-reader'
export { AssetUploader } from './assets/asset-uploader'
export { EditRepository } from './assets/edit-repository'
export { ArchiveRepository } from './archive-repository'
export { AssetTrasher } from './asset-trasher'
export { FavouriteRepository } from './favourite-repository'
export { WholePictureReader } from './whole-picture-reader'
