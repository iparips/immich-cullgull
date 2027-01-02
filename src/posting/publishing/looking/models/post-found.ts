import type { RemotePost } from '../../../pixelfed/posts/models/remote-post'

export class PostFound {
  readonly kind = 'found' as const

  constructor(readonly post: RemotePost) {}
}
