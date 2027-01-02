import {
  AlbumReader,
  AssetSearcher,
  ImageReader,
  ImmichRequestSender,
  PhotoTagger,
} from '../../shared/immich'
import { GroupReader, GroupTagger, PostTagReader } from '../immich'
import { PhotoPreparer } from '../photos'
import type { TagPattern } from '../rules'
import type { PostingParts } from './posting-parts'

export interface ImmichReaders {
  albums: AlbumReader
  groups: GroupReader
  tagger: GroupTagger
  images: ImageReader
  preparer: PhotoPreparer
}

/**
 * Builds what reads Immich, and what tags photos there.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class ImmichReadersFactory {
  static build({ config, fetchFn }: PostingParts, pattern: TagPattern): ImmichReaders {
    const sender = new ImmichRequestSender(config.immichUrl, config.immichApiKey, fetchFn)
    const searcher = new AssetSearcher(sender)
    const albums = new AlbumReader(sender, searcher)
    const tagReader = new PostTagReader(sender, pattern)
    const images = new ImageReader(sender)
    return {
      albums,
      groups: new GroupReader(tagReader, searcher, pattern, albums),
      tagger: new GroupTagger(tagReader, new PhotoTagger(sender)),
      images,
      preparer: new PhotoPreparer(images),
    }
  }
}
