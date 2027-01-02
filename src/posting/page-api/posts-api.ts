import type { JsonClient } from '../../shared/page-client'
import type { AlbumSummary, NamedAlbum } from '../../shared/wire/models/album-summary'
import type { Photo } from '../../shared/wire/models/photo'
import type { ConnectionView } from '../wire/models/connection-view'
import type { GroupDelivery } from '../wire/models/group-delivery'
import type { GroupProgress } from '../wire/models/group-progress'
import type { GroupingAnswer, GroupName } from '../wire/models/grouping'
import type { PostsView } from '../wire/models/posts-view'
import type { PublishRequest } from '../wire/models/publish-request'
import type { QueueView } from '../wire/models/queue-view'
import type { SuggestionRequest } from '../wire/models/suggestion-request'

/**
 * Calls the page's own server. Every method throws with the server's message when it refuses.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 */
export class PostsApi {
  constructor(private readonly client: JsonClient) {}

  readConnection(): Promise<ConnectionView> {
    return this.client.readJson('/api/connection')
  }

  async startSignIn(server: string): Promise<void> {
    await this.client.send('/api/sign-in', { method: 'POST', body: JSON.stringify({ server }) })
  }

  listAlbums(): Promise<AlbumSummary[]> {
    return this.client.readJson('/api/albums')
  }

  readPosts(): Promise<PostsView> {
    return this.client.readJson('/api/posts')
  }

  chooseAlbum({ id, name }: NamedAlbum): Promise<PostsView> {
    return this.putJson('/api/album', { id, name })
  }

  refresh(): Promise<PostsView> {
    return this.client.postJson('/api/refresh', {})
  }

  saveCaption(postId: number, caption: string): Promise<void> {
    return this.saveText(`/api/posts/${postId}/caption`, { caption })
  }

  saveAltText(postId: number, assetId: string, altText: string): Promise<void> {
    return this.saveText(`/api/posts/${postId}/photos/${assetId}/alt-text`, { altText })
  }

  saveOrder(postId: number, assetIds: readonly string[]): Promise<PostsView> {
    return this.putJson(`/api/posts/${postId}/order`, { assetIds })
  }

  makeGroup({ title, slug }: GroupName, assetIds: readonly string[]): Promise<GroupingAnswer> {
    return this.client.postJson('/api/posts', { title, slug, assetIds })
  }

  addPhotos(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> {
    return this.client.postJson(`/api/posts/${postId}/photos`, { assetIds })
  }

  undoGrouping(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> {
    return this.client.postJson(`/api/posts/${postId}/undo`, { assetIds })
  }

  takeOut(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> {
    return this.client.postJson(`/api/posts/${postId}/take-out`, { assetIds })
  }

  /** Answers once the publish has started. */
  publish(postId: number, request: PublishRequest): Promise<PostsView> {
    return this.client.postJson(`/api/posts/${postId}/publish`, request)
  }

  /** Answers once the server has looked for the post. */
  checkAgain(postId: number): Promise<PostsView> {
    return this.client.postJson(`/api/posts/${postId}/check`, {})
  }

  /** Of each group that was sent and is not published. */
  readDeliveries(): Promise<GroupDelivery[]> {
    return this.client.readJson('/api/deliveries')
  }

  /** Has Mistral write what a group that is new, or has new photos, still misses. */
  openGroup(postId: number): Promise<PostsView> {
    return this.client.postJson(`/api/posts/${postId}/opened`, {})
  }

  /** Answers once Mistral was asked, and not when it has written. */
  suggest(postId: number, request: SuggestionRequest): Promise<PostsView> {
    return this.client.postJson(`/api/posts/${postId}/suggestions`, request)
  }

  undoSuggestion(postId: number): Promise<PostsView> {
    return this.client.postJson(`/api/posts/${postId}/suggestions/undo`, {})
  }

  /** Of each group that Mistral is writing for. */
  readSuggestions(): Promise<GroupProgress[]> {
    return this.client.readJson('/api/suggestions')
  }

  /** Whether Mistral writes for new groups without being asked. */
  async saveSuggests(isOn: boolean): Promise<PostsView> {
    const body = JSON.stringify({ isOn })
    const response = await this.client.send('/api/settings/suggestions', { method: 'PUT', body })
    return (await response.json()) as PostsView
  }

  savePostingTimes(times: NonNullable<QueueView['times']>): Promise<PostsView> {
    return this.putJson('/api/posting-times', times)
  }

  /** The browser keeps a picture with its file name, which holds the position, so both are asked for. */
  static getPhotoUrl(preparedKey: string, position: number): string {
    return `/api/photos/${preparedKey}?position=${position}`
  }

  /** position counts from 1, in the order the post was sent. */
  static getHistoryPhotoUrl(postId: number, position: number): string {
    return `/api/history/${postId}/photos/${position}`
  }

  /** Holds the picture's version, so that the browser asks again after an edit. */
  static getAlbumPhotoUrl(this: void, photo: Photo, size: 'thumbnail' | 'preview'): string {
    const path = `/api/album-photos/${photo.id}/${size}`
    if (photo.pictureVersion === null) return path
    return `${path}?${new URLSearchParams({ v: photo.pictureVersion })}`
  }

  /** Asks for the picture again, and gives the server's message. Null when it now answers. */
  readPhotoFailure(preparedKey: string): Promise<string | null> {
    return this.client.send(`/api/photos/${preparedKey}`, {}).then(
      () => null,
      (error: Error) => error.message,
    )
  }

  private async putJson(path: string, body: object): Promise<PostsView> {
    const response = await this.client.send(path, { method: 'PUT', body: JSON.stringify(body) })
    return (await response.json()) as PostsView
  }

  /** keepalive lets a save that starts as the page closes still arrive. */
  private async saveText(path: string, text: object): Promise<void> {
    await this.client.send(path, { method: 'PUT', body: JSON.stringify(text), keepalive: true })
  }
}
