import type { Logger } from '../../shared/server'
import type { AccountRepository } from '../accounts'
import type { DeliveryRepository } from '../deliveries'
import type { PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import {
  AccountReader,
  MediaUploader,
  type PixelfedRequestSender,
  PostCreator,
  RecentPostReader,
  UploadChecker,
} from '../pixelfed'
import type { PostsViewReader } from '../posts-view'
import {
  AttemptRunner,
  ConfirmedPostPublisher,
  ConfirmedTextSaver,
  LostPostFinder,
  PhotoSender,
  PostPublisher,
  PreparedFileReader,
  PublishedRecorder,
  PublishGuard,
  PublishingLogger,
  UnknownPostChecker,
} from '../publishing'
import type { PostServices } from '../server'
import type { TextRepository } from '../suggestions'

export interface PublishingParts {
  accounts: AccountRepository
  texts: TextRepository
  deliveries: DeliveryRepository
  viewReader: PostsViewReader
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  sender: PixelfedRequestSender
  logger: Logger
}

export interface PublishingServices extends Pick<PostServices, 'publisher' | 'checker'> {
  postPublisher: PostPublisher
  guard: PublishGuard
  saver: ConfirmedTextSaver
}

/**
 * Builds what publishes a group, and what looks for a lost post.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class PublishingFactory {
  static build(parts: PublishingParts): PublishingServices {
    const { accounts, texts, deliveries, viewReader, preparedRepository } = parts
    const logger = new PublishingLogger(parts.logger)
    const recorder = new PublishedRecorder(deliveries, viewReader, preparedRepository, logger)
    const checker = PublishingFactory.buildChecker(parts, recorder, logger)
    const runner = PublishingFactory.buildRunner(parts, recorder, logger)
    const guard = new PublishGuard(viewReader, accounts, Date.now)
    const postPublisher = new PostPublisher({ guard, runner, checker }, accounts, deliveries)
    const saver = new ConfirmedTextSaver(guard, texts)
    const publisher = new ConfirmedPostPublisher(saver, postPublisher, texts)
    return { publisher, checker, postPublisher, guard, saver }
  }

  private static buildChecker(
    { accounts, deliveries, sender }: PublishingParts,
    recorder: PublishedRecorder,
    logger: PublishingLogger,
  ): UnknownPostChecker {
    const posts = new RecentPostReader(sender)
    const finder = new LostPostFinder(posts, new UploadChecker(sender), Date.now)
    return new UnknownPostChecker({ accounts, finder, recorder }, deliveries, logger)
  }

  private static buildRunner(
    { deliveries, preparedReader, sender }: PublishingParts,
    recorder: PublishedRecorder,
    logger: PublishingLogger,
  ): AttemptRunner {
    const steps = {
      files: new PreparedFileReader(preparedReader),
      accounts: new AccountReader(sender),
      uploader: new MediaUploader(sender),
    }
    const photoSender = new PhotoSender(steps, deliveries)
    const creator = new PostCreator(sender)
    return new AttemptRunner({ photoSender, creator, recorder }, deliveries, logger)
  }
}
