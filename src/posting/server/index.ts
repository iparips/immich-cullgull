/*
 * PostingServer
 *   +--> shared/server.RequestGuard
 *   +--> shared/server.StaticFiles --> [Built page files]
 *   +--> PostingRoutes
 * PostingRoutes
 *   +--> ConnectionRoutes, PostRoutes, GroupingRoutes, PublishRoutes
 *   +--> PhotoRoutes, AlbumPhotoRoutes, HistoryPhotoRoutes
 * ConnectionRoutes
 *   +--> accounts.AccountConnector --> [Pixelfed API], [Posting database], [Key file]
 *   +--> accounts.AccountStatusReader --> [Posting database], [Key file]
 *   +--> accounts.SignInRepository
 * PostRoutes
 *   +--> posts-view.PostsViewReader, groups.PostRepository --> [Posting database]
 *   +--> deliveries.DeliveryRepository --> [Posting database]
 *   +--> groups.GroupRefresher --> [Immich API], [Pixelfed API], [Posting database]
 *   +--> photos.PreparedPhotoRepository --> [Prepared pictures folder]
 *   +--> shared/immich.AlbumReader --> [Immich API]
 * GroupingRoutes
 *   +--> groups.GroupChanger --> [Immich API], [Posting database]
 *   +--> posts-view.PostsViewReader, groups.AlbumPhotoRepository --> [Posting database]
 * PublishRoutes
 *   +--> publishing.ConfirmedPostPublisher
 *          --> [Immich API], [Pixelfed API], [Posting database]
 *          --> [Key file], [Prepared pictures folder]
 *   +--> publishing.UnknownPostChecker
 *          --> [Pixelfed API], [Posting database], [Key file], [Prepared pictures folder]
 *   +--> posts-view.PostsViewReader, deliveries.DeliveryRepository --> [Posting database]
 * PhotoRoutes
 *   +--> posts-view.PostsViewReader --> [Posting database]
 *   +--> photos.PreparedPhotoReader --> [Immich API], [Prepared pictures folder]
 * AlbumPhotoRoutes
 *   +--> groups.AlbumPhotoRepository --> [Posting database]
 *   +--> shared/immich.ImageReader --> [Immich API]
 * HistoryPhotoRoutes
 *   +--> deliveries.DeliveryRepository --> [Posting database]
 *   +--> shared/immich.ImageReader --> [Immich API]
 */
export { AlbumPhotoRoutes } from './routes/album-photo-routes'
export { ConnectionRoutes } from './routes/connection-routes'
export { GroupingRoutes } from './routes/grouping-routes'
export { HistoryPhotoRoutes } from './routes/sending/history-photo-routes'
export { PhotoRoutes } from './routes/photo-routes'
export { PostRoutes } from './routes/post-routes'
export type { PostServices } from './routes/post-services'
export { PostingConfig } from './posting-config'
export { PostingRoutes } from './routes/posting-routes'
export { PostingServer } from './posting-server'
export { PublishRoutes } from './routes/sending/publish-routes'
