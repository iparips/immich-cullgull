import type { RemotePost } from './remote-post'

export class PostCreated {
  readonly kind = 'created' as const

  constructor(readonly post: RemotePost) {}
}
