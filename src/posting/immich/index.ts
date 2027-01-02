/*
 * GroupReader
 *   +--> PostTagReader
 *   +--> AlbumSorter --> FoundPhotoBuilder
 *   +--> shared/immich.AlbumReader, shared/immich.AssetSearcher --> [Immich API]
 * GroupTagger
 *   +--> PostTagReader
 *   +--> shared/immich.PhotoTagger --> [Immich API]
 * DescriptionReader, PostTagReader --> shared/immich.ImmichRequestSender --> [Immich API]
 */
export { DescriptionReader } from './description-reader'
export { GroupReader } from './group-reader'
export { GroupTagger } from './group-tagger'
export { PostTagReader } from './post-tag-reader'
