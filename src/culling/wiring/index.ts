/*
 * CullingServerFactory
 *   +--> CullingServicesFactory
 *   +--> server.PageServer --> [Immich API], [Mistral API], [State folder], [Built page files]
 * CullingServicesFactory
 *   +--> AlbumReadersFactory, MarkRepositoryFactory
 *   +--> CropServiceFactory, WeeklyPicksReaderFactory
 *   +--> server.PhotoMover, server.AlbumAdder --> [Immich API], [State folder]
 *   +--> server.MoveUndoer, server.AlbumRemover --> [Immich API]
 * AlbumReadersFactory
 *   +--> shared/immich.AlbumReader --> [Immich API]
 *   +--> immich.AddableAlbumReader, immich.OtherAlbumsReader --> [Immich API]
 * MarkRepositoryFactory --> server.MarkRepository --> [Immich API], [State folder]
 * CropServiceFactory --> server.CropService --> [Immich API], [State folder]
 * WeeklyPicksReaderFactory --> server.WeeklyPicksReader --> [Immich API], [Mistral API]
 */
export { CropServiceFactory } from './crop-service-factory'
export { CullingServerFactory } from './culling-server-factory'
