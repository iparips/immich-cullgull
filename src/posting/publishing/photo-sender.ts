import { AttemptFinder, type DeliveryRepository } from '../deliveries'
import type { AccountReader, MediaUploader } from '../pixelfed'
import { NewPost } from '../pixelfed/posts/models/new-post'
import { AttemptFaults, ErrorCause, FailureMessages } from './failures'
import { AttemptFailure } from './models/attempt-failure'
import type { PreparedFile } from './models/prepared-file'
import type { PublishJob } from './models/publish-job'
import type { PreparedFileReader } from './prepared-file-reader'

export interface PhotoSenderSteps {
  files: PreparedFileReader
  accounts: AccountReader
  uploader: MediaUploader
}

/**
 * Uploads the photos of a post, and saves each upload before the next request.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Prepared pictures folder: reads, writes
 */
export class PhotoSender {
  constructor(
    private readonly steps: PhotoSenderSteps,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /** What the final request needs. Throws AttemptFailure at the first step that fails. */
  async send(job: PublishJob): Promise<NewPost> {
    const { delivery, photos, session } = job
    const files = await this.steps.files.readFiles(photos).catch((error: unknown) => {
      throw AttemptFailure.buildFrom('prepare', error, session.server)
    })
    await this.verifyAccount(job)
    const mediaIds = await files.reduce<Promise<readonly string[]>>(
      async (earlier, file, index) => [...(await earlier), await this.upload(job, file, index + 1)],
      Promise.resolve([]),
    )
    const { caption } = AttemptFinder.getLast(delivery)
    return new NewPost(caption, mediaIds, delivery.idempotencyKey)
  }

  /** Reading the account also marks it active, without which Pixelfed takes nothing. */
  private async verifyAccount({ session, delivery }: PublishJob): Promise<void> {
    const { server } = session
    const profile = await this.steps.accounts.readProfile(session).catch((error: unknown) => {
      throw AttemptFailure.buildFrom('verify', error, server)
    })
    if (profile.id === AttemptFinder.getLast(delivery).account.id) return
    const message = FailureMessages.describeOtherAccount(server)
    throw new AttemptFailure('verify', message, 'another account', 'access')
  }

  private async upload(
    { delivery, session }: PublishJob,
    { photo, upload }: PreparedFile,
    position: number,
  ): Promise<string> {
    const { assetId, altText } = photo.content
    const { isEdited } = photo.found
    try {
      const mediaId = await this.steps.uploader.upload(session, upload)
      const { id: attemptId } = AttemptFinder.getLast(delivery)
      this.deliveries.saveUpload(attemptId, { position, assetId, isEdited, altText, mediaId })
      return mediaId
    } catch (error) {
      const message = FailureMessages.describePhoto(position, error, session.server)
      const fault = AttemptFaults.find('upload', error)
      throw new AttemptFailure('upload', message, ErrorCause.describe(error), fault)
    }
  }
}
