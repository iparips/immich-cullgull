import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RemotePost } from '../../pixelfed/posts/models/remote-post'
import { aDelivery, anAttempt } from '../../testUtils/a-delivery'
import { LookUnsure } from '../looking/models/look-unsure'
import { PostAbsent } from '../looking/models/post-absent'
import { PostFound } from '../looking/models/post-found'
import { PublishingLogger } from '../publishing-logger'

const doubt = { reason: 'This went to @ada on pixelfed.example.', checkAfter: null }

describe('PublishingLogger', () => {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const publishingLogger = new PublishingLogger(logger)

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('logs a post begun, with its last attempt and no text of it', () => {
    const attempts = [anAttempt({ id: 1 }), anAttempt({ id: 2, photoCount: 3 })]

    publishingLogger.logBegun(aDelivery({ postId: 12, attempts }))

    expect(logger.info).toHaveBeenCalledExactlyOnceWith('Publishing: post 12, attempt 2, 3 photos')
  })

  it('logs a published post', () => {
    publishingLogger.logPublished(12, '77')

    expect(logger.info).toHaveBeenCalledExactlyOnceWith('Published: post 12, Pixelfed post 77')
  })

  it('logs a failed post as an error, with the step', () => {
    publishingLogger.logFailed(12, 'upload', 'status 500')

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      'Publish failed: post 12, at upload, status 500',
    )
  })

  it('logs an unknown post as an error', () => {
    publishingLogger.logUnknown(12, 'no answer')

    expect(logger.error).toHaveBeenCalledExactlyOnceWith('Post unknown: post 12, no answer')
  })

  it.each([
    ['found', new PostFound(new RemotePost('77', 'https://pixelfed.example', null, []))],
    ['absent', new PostAbsent()],
    ['not sure', new LookUnsure(doubt)],
    ['not sure, status 500', new LookUnsure(doubt, 'status 500')],
  ])('logs a look that ended %s as a warning, without the reason', (words, outcome) => {
    publishingLogger.logLook(12, outcome)

    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(`Looked for post 12: ${words}`)
  })

  it.each([
    [12, 'Could not look for post 12: Error'],
    [null, 'Could not look for posts: Error'],
  ])('logs a look that broke off as an error: %s', (postId, line) => {
    publishingLogger.logLookFailed(postId, 'Error')

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(line)
  })

  it('logs files that stayed as a warning', () => {
    publishingLogger.logFilesKept(12, 'Error')

    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
      'Prepared files not deleted: post 12, Error',
    )
  })
})
