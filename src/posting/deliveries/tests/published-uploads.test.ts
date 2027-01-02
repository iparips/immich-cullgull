import { describe, expect, it } from 'vitest'
import { aDelivery, anAttempt, anUpload, aPublishedDelivery } from '../../testUtils/a-delivery'
import { PublishedUploads } from '../published-uploads'

describe('PublishedUploads', () => {
  const upload = (assetId: string) => anUpload({ assetId })
  const link = 'https://pixelfed.example/p/ada/77'
  const publishedAt = (at: string, attemptId = 1) => ({ link, at, attemptId })

  it('counts the photos of the attempt that made the post, and of no other', () => {
    const attempts = [
      anAttempt({ id: 1, uploads: [upload('a'), upload('b')] }),
      anAttempt({ id: 2, uploads: [upload('a')] }),
    ]
    const published = publishedAt('2027-01-02T10:00:00.000Z', 2)
    const uploads = new PublishedUploads([aPublishedDelivery({ postId: 12, attempts, published })])

    expect(['a', 'b'].map((id) => uploads.isHeldBy(12, id))).toEqual([true, false])
    expect(uploads.isHeldBy(13, 'a')).toBe(false)
    expect([...uploads.buildLastTimes()]).toEqual([['a', '2027-01-02T10:00:00.000Z']])
  })

  it('gives the newer time of a photo in two posts', () => {
    const attempts = [anAttempt({ uploads: [upload('a')] })]
    const posts = ['2027-01-02T10:00:00.000Z', '2026-03-12T10:00:00.000Z'].map((at, index) =>
      aPublishedDelivery({ postId: index, attempts, published: publishedAt(at) }),
    )

    const times = new PublishedUploads(posts).buildLastTimes()

    expect(times.get('a')).toBe('2027-01-02T10:00:00.000Z')
  })

  it('counts nothing of a post that may not have been made', () => {
    const attempts = [anAttempt({ uploads: [upload('a')] })]
    const uploads = new PublishedUploads([aDelivery({ postId: 12, attempts })])

    expect(uploads.isPublished(12)).toBe(false)
    expect(uploads.isHeldBy(12, 'a')).toBe(false)
    expect([...uploads.buildLastTimes()]).toEqual([])
  })
})
