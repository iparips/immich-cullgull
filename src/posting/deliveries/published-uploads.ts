import type { Delivery } from './models/delivery'

interface PublishedUpload {
  postId: number
  assetId: string
  publishedAt: string
}

/** Which photos went out, and with which post. */
export class PublishedUploads {
  private readonly uploads: readonly PublishedUpload[]

  constructor(private readonly deliveries: readonly Delivery[]) {
    this.uploads = deliveries.flatMap((delivery) => PublishedUploads.listUploads(delivery))
  }

  isPublished(postId: number): boolean {
    return this.deliveries.some((one) => one.postId === postId && one.published !== null)
  }

  /** Whether the post that was published held the photo. */
  isHeldBy(postId: number, assetId: string): boolean {
    return this.uploads.some((upload) => upload.postId === postId && upload.assetId === assetId)
  }

  /** ISO time of each photo's newest post, by its ID. */
  buildLastTimes(): ReadonlyMap<string, string> {
    const oldestFirst = this.uploads.toSorted((a, b) => a.publishedAt.localeCompare(b.publishedAt))
    return new Map(oldestFirst.map(({ assetId, publishedAt }) => [assetId, publishedAt]))
  }

  /** Of the attempt that made the post alone. None for a post not published. */
  private static listUploads({ postId, attempts, published }: Delivery): PublishedUpload[] {
    if (published === null) return []
    return attempts
      .filter(({ id }) => id === published.attemptId)
      .flatMap(({ uploads }) => uploads)
      .map(({ assetId }) => ({ postId, assetId, publishedAt: published.at }))
  }
}
