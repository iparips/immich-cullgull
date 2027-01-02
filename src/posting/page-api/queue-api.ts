import type { JsonClient } from '../../shared/page-client'
import type { PostsView } from '../wire/models/posts-view'
import type { PublishRequest } from '../wire/models/publish-request'
import type { QueueView } from '../wire/models/queue-view'

/**
 * Calls the page's own server on the Queue and its times. Every method throws with the server's
 * message when it refuses.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 */
export class QueueApi {
  constructor(private readonly client: JsonClient) {}

  readQueue(): Promise<QueueView> {
    return this.client.readJson('/api/queue')
  }

  approve(postId: number, request: PublishRequest): Promise<PostsView> {
    return this.client.postJson(`/api/queue/${postId}`, request)
  }

  takeOutOfQueue(postId: number): Promise<PostsView> {
    return this.deleteJson(`/api/queue/${postId}`)
  }

  saveQueueOrder(postIds: readonly number[]): Promise<PostsView> {
    return this.client.putJson('/api/queue/order', { postIds })
  }

  pauseQueue(): Promise<PostsView> {
    return this.client.postJson('/api/queue/pause', {})
  }

  resumeQueue(): Promise<PostsView> {
    return this.client.postJson('/api/queue/resume', {})
  }

  dismissRemoval(postId: number): Promise<PostsView> {
    return this.deleteJson(`/api/queue/removals/${postId}`)
  }

  savePostingTimes(times: NonNullable<QueueView['times']>): Promise<PostsView> {
    return this.client.putJson('/api/posting-times', times)
  }

  private async deleteJson(path: string): Promise<PostsView> {
    const response = await this.client.send(path, { method: 'DELETE' })
    return (await response.json()) as PostsView
  }
}
