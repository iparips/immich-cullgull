// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { ConfirmedPost } from '../../publishing/models/confirmed-post'
import { ContentPhoto } from '../../publishing/models/content-photo'
import { PostContent } from '../../publishing/models/post-content'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import { anAlbum, aQueuedDatabase, aSchedule, type Schedule } from '../../testUtils/a-schedule'

const NOW = '2027-01-02T12:00:00.000Z'

/** Boats is queued, and trams is not. */
describe('QueueApprover', () => {
  let schedule: Schedule
  const listIds = () => schedule.queue.list().map(({ postId }) => postId)
  const confirm = (caption = 'New caption', assetId = 'trams') => {
    const group = schedule.viewReader.read().groups.find(({ postId }) => postId === 1)
    const shown = group ? PostContent.buildFrom(group, aServerLimits()).photos : []
    const photos = shown.map(({ preparedKey }) => new ContentPhoto(assetId, 'A tram', preparedKey))
    return new ConfirmedPost('ada', 'pixelfed.example', new PostContent(caption, photos))
  }

  beforeEach(async () => {
    const album = anAlbum('trams', 'boats')
    schedule = await aSchedule(await aQueuedDatabase(album), vi.fn(), () => Date.parse(NOW), album)
    schedule.queue.remove(1)
  })

  describe('approve', () => {
    it('saves the texts, and puts the group last with its photos', () => {
      schedule.approver.approve(1, confirm())

      expect(listIds()).toEqual([2, 1])
      expect(schedule.queue.list()[1]).toEqual({
        postId: 1,
        photos: { versions: { trams: 'AAAA' } },
        lastAttemptId: null,
        editedAt: null,
      })
      expect(schedule.posts.findPost(1)).toMatchObject({
        caption: 'New caption',
        photos: [{ altText: 'A tram' }],
      })
    })

    it('ends the review, so that an answer from Mistral that comes later changes nothing', () => {
      const run = schedule.suggestions.begin(1, [null, 'trams'])
      schedule.texts.saveSuggested(1, null, 'Suggested')

      schedule.approver.approve(1, confirm())
      schedule.suggestions.fail(run, 'No answer')

      expect(schedule.suggestions.find(1)).toMatchObject({
        state: 'idle',
        isToReview: false,
        texts: [
          { key: null, origin: 'typed', isAwaited: false },
          { key: 'trams', origin: 'typed', isAwaited: false },
        ],
      })
    })

    it('keeps the review when a problem stops it', () => {
      schedule.suggestions.begin(1, [null])
      schedule.texts.saveSuggested(1, null, 'Suggested')

      expect(() => schedule.approver.approve(1, confirm(''))).toThrow(PostingRefusal)

      expect(schedule.suggestions.find(1)).toMatchObject({ state: 'writing', isToReview: true })
    })

    it('counts from now when the Queue was empty', () => {
      schedule.queue.remove(2)

      schedule.approver.approve(1, confirm())

      expect(schedule.states.find().countFrom).toBe(NOW)
    })

    it.each([
      ['a problem stops it', () => confirm('')],
      ['its photos are others', () => confirm('New caption', 'another')],
    ])('throws and queues nothing when %s', (_, confirmFn) => {
      expect(() => schedule.approver.approve(1, confirmFn())).toThrow(PostingRefusal)

      expect(listIds()).toEqual([2])
    })

    it('throws and queues nothing when the group is publishing', () => {
      const confirmed = confirm()
      schedule.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())

      expect(() => schedule.approver.approve(1, confirmed)).toThrow(PostingRefusal.locked())

      expect(listIds()).toEqual([2])
    })

    it('queues a group that failed before, and keeps which attempt that was', () => {
      const { attempts } = schedule.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())
      schedule.deliveries.markFailed(1, attempts[0].id, 'No', 'group')

      schedule.approver.approve(1, confirm())

      expect(schedule.queue.list()[1].lastAttemptId).toBe(attempts[0].id)
    })

    it('queues a group when access has expired', async () => {
      const expiresAt = '2027-01-01T00:00:00.000Z'
      await schedule.accounts.save(aPixelfedAccount({ expiresAt }), 'a-token')

      schedule.approver.approve(1, confirm())

      expect(listIds()).toEqual([2, 1])
    })
  })
})
