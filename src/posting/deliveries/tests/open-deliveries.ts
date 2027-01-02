import { aNewAttempt } from '../../testUtils/a-delivery'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { RemotePost } from '../../pixelfed/posts/models/remote-post'
import { DeliveryRepository } from '../delivery-repository'

export const ADA = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
const START_MS = Date.parse('2027-01-02T10:00:00.000Z')

/** A repository over posts 1 to 4, whose clock gains a second at each reading. */
export function openDeliveries(): DeliveryRepository {
  const database = openTestDatabase()
  database.exec("INSERT INTO post (tag_name) VALUES ('a'), ('b'), ('c'), ('d')")
  let nowMs = START_MS
  return new DeliveryRepository(database, () => (nowMs += 1000) - 1000)
}

/** Begins the post, and returns the ID of its attempt. */
export function beginPost(
  deliveries: DeliveryRepository,
  postId = 1,
  scheduledFor: string | null = null,
): number {
  const { attempts } = deliveries.begin(postId, ADA, aNewAttempt({ scheduledFor }))
  return attempts[attempts.length - 1].id
}

/** Post 1 publishing, 2 unknown, 3 published and 4 failed. */
export function beginOneInEachState(deliveries: DeliveryRepository): void {
  const attemptIds = [1, 2, 3, 4].map((postId) => beginPost(deliveries, postId))
  deliveries.markUnknown(2, attemptIds[1], { reason: 'Could not check.', checkAfter: null })
  deliveries.markPublished(3, attemptIds[2], aRemotePost())
  deliveries.markFailed(4, attemptIds[3], 'No')
}

export function aRemotePost(fields: Partial<RemotePost> = {}): RemotePost {
  const { createdAt = '2027-01-02T09:59:00.000Z', mediaIds = ['5'] } = fields
  return new RemotePost('77', 'https://pixelfed.example/p/ada/77', createdAt, mediaIds)
}
