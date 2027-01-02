/*
 * PostsViewReader
 *   +--> accounts.AccountRepository --> [Posting database], [Key file]
 *   +--> groups.PostRepository, groups.LoosePhotoReader --> [Posting database]
 *   +--> groups.AlbumChoiceRepository --> [Posting database]
 *   +--> deliveries.DeliveryRepository --> [Posting database]
 *   +--> PostSorter, HistoryBuilder
 *   +--> GroupViewBuilder --> DeliveryViewBuilder, photos.PhotoRecipe
 */
export { DeliveryViewBuilder } from './delivery-view-builder'
export { PostsViewReader, type ViewStores } from './posts-view-reader'
