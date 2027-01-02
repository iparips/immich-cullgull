/*
 * PostsViewReader
 *   +--> accounts.AccountRepository --> [Posting database], [Key file]
 *   +--> groups.PostRepository, groups.LoosePhotoReader --> [Posting database]
 *   +--> groups.AlbumChoiceRepository --> [Posting database]
 *   +--> deliveries.DeliveryRepository --> [Posting database]
 *   +--> suggestions.SuggestionRepository --> [Posting database]
 *   +--> settings.SuggestionSettings --> [Posting database]
 *   +--> queue.QueueViewReader --> [Posting database]
 *   +--> PostSorter, HistoryBuilder
 *   +--> GroupViewBuilder
 *          --> DeliveryViewBuilder, SuggestionViewBuilder
 *          --> photos.PhotoRecipe, rules.PostChecker
 */
export { DeliveryViewBuilder } from './delivery-view-builder'
export { PostsViewReader, type ViewStores } from './posts-view-reader'
