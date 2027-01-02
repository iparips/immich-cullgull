/*
 * PostsViewReader
 *   +--> accounts.AccountRepository --> [Posting database], [Key file]
 *   +--> groups.PostRepository, groups.LoosePhotoReader --> [Posting database]
 *   +--> groups.AlbumChoiceRepository --> [Posting database]
 *   +--> photos.PhotoRecipe
 */
export { PostsViewReader } from './posts-view-reader'
