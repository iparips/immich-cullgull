import type { ImmichRequestSender } from '../../shared/immich'
import type { TagPattern } from '../rules'
import type { PostTag } from './models/post-tag'

export class PostTagReader {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly pattern: TagPattern,
  ) {}

  /** The tag cullgull, and every tag under it. Immich's value field is the full name. */
  async readTags(): Promise<PostTag[]> {
    const tags = await this.sender.sendJson<{ id: string; value: string }[]>('GET', '/api/tags')
    return tags
      .filter(({ value }) => this.pattern.isUnderStart(value))
      .map(({ id, value }) => ({ id, name: value }))
  }
}
