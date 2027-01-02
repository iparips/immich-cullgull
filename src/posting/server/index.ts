/*
 * PostingServer
 *   +--> shared/server.RequestGuard
 *   +--> shared/server.StaticFiles --> [Built page files]
 *   +--> PostingRoutes
 * PostingRoutes
 *   +--> ConnectionRoutes, PostRoutes, GroupingRoutes
 *   +--> PhotoRoutes, AlbumPhotoRoutes
 * ConnectionRoutes
 *   +--> accounts.AccountConnector --> [Pixelfed API], [Posting database], [Key file]
 *   +--> accounts.AccountStatusReader --> [Posting database], [Key file]
 *   +--> accounts.SignInRepository
 * PostRoutes
 *   +--> posts-view.PostsViewReader, groups.PostRepository --> [Posting database]
 *   +--> groups.GroupRefresher --> [Immich API], [Pixelfed API], [Posting database]
 *   +--> photos.PreparedPhotoRepository --> [Prepared pictures folder]
 *   +--> shared/immich.AlbumReader --> [Immich API]
 * GroupingRoutes
 *   +--> groups.GroupChanger --> [Immich API], [Posting database]
 *   +--> posts-view.PostsViewReader, groups.AlbumPhotoRepository --> [Posting database]
 * PhotoRoutes
 *   +--> posts-view.PostsViewReader --> [Posting database]
 *   +--> photos.PreparedPhotoReader --> [Immich API], [Prepared pictures folder]
 * AlbumPhotoRoutes
 *   +--> groups.AlbumPhotoRepository --> [Posting database]
 *   +--> shared/immich.ImageReader --> [Immich API]
 */
export { AlbumPhotoRoutes } from './routes/album-photo-routes'
export { ConnectionRoutes } from './routes/connection-routes'
export { GroupingRoutes } from './routes/grouping-routes'
export { PhotoRoutes } from './routes/photo-routes'
export { PostRoutes } from './routes/post-routes'
export type { PostServices } from './routes/post-services'
export { PostingConfig } from './posting-config'
export { PostingRoutes } from './routes/posting-routes'
export { PostingServer } from './posting-server'
