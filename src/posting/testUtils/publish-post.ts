import type { DeliveryRepository } from '../deliveries'
import { aNewAttempt, aNewUpload } from './a-delivery'

/** Begins an attempt that uploads those photos. Gives its ID. */
export function sendPhotos(
  deliveries: DeliveryRepository,
  postId: number,
  assetIds: readonly string[],
  scheduledFor: string | null = null,
): number {
  const account = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
  const { attempts } = deliveries.begin(
    postId,
    account,
    aNewAttempt({ photoCount: assetIds.length, scheduledFor }),
  )
  const attemptId = attempts[attempts.length - 1].id
  assetIds.forEach((assetId, index) =>
    deliveries.saveUpload(attemptId, aNewUpload({ position: index + 1, assetId })),
  )
  return attemptId
}

/** Publishes a post with those photos. */
export function publishPost(
  deliveries: DeliveryRepository,
  postId: number,
  assetIds: readonly string[],
  createdAt: string | null = null,
): void {
  deliveries.markPublished(postId, sendPhotos(deliveries, postId, assetIds), {
    id: '77',
    url: 'https://pixelfed.example/p/ada/77',
    createdAt,
    mediaIds: null,
  })
}
