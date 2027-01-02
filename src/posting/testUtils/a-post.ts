import type { Post } from '../groups/models/post'
import { PostPhoto } from '../groups/models/post-photo'
import { aFoundPhoto } from './a-found-photo'

/** With the tags that put it in other groups too. */
export function aPostPhoto(assetId: string, otherTags: readonly string[] = []): PostPhoto {
  return new PostPhoto(aFoundPhoto({ assetId, otherTags }), '')
}

/** Of one photo in the album. */
export function aPost(fields: Partial<Post> = {}): Post {
  return {
    id: 12,
    tagName: 'cullgull/2026-12/trams',
    title: null,
    caption: 'Trams at night',
    photos: [aPostPhoto('photo-1')],
    videoCount: 0,
    ...fields,
  }
}
