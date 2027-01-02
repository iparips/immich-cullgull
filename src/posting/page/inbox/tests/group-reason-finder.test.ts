import { describe, expect, it } from 'vitest'
import { aServerLimits } from '../../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView, aPostsView, aQueueView } from '../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../testUtils/a-suggestion'
import type { DeliveryView } from '../../../wire/models/delivery-view'
import type { GroupView } from '../../../wire/models/posts-view'
import type { QueueView } from '../../../wire/models/queue-view'
import { QueuePlaces } from '../../queue-places'
import { GroupReasonFinder } from '../group-reason-finder'

describe('GroupReasonFinder.find', () => {
  const NO_ANSWER = 'Mistral did not answer. Try again, or type it.'
  const find = (fields: Partial<GroupView>, queue: Partial<QueueView> = {}) => {
    const group = aGroupView(fields)
    const places = new QueuePlaces(aPostsView({ groups: [group], queue: aQueueView(queue) }))
    return new GroupReasonFinder(aServerLimits({ maxCharacters: 20 }), places).find(group)
  }
  const aDelivery = (fields: Partial<DeliveryView>): DeliveryView => ({
    state: 'failed',
    reason: null,
    fault: null,
    checkAfter: null,
    progress: null,
    ...fields,
  })
  const inTwoGroups = [aPhotoView({ fileName: 'a.jpg', otherTags: ['cullgull/2026-12/boats'] })]

  it.each([
    [aDelivery({ reason: 'Daily limit reached.' }), 'Not published. Daily limit reached.'],
    [aDelivery({ state: 'unknown' }), 'Unknown'],
  ])('gives how the publish ended, before a problem: %j', (delivery, text) => {
    expect(find({ delivery, caption: '' })).toEqual({ text, isReview: false })
  })

  it('gives null while it is being published', () => {
    const suggestion = aSuggestionView({ isToReview: true })

    expect(find({ delivery: aDelivery({ state: 'publishing' }), suggestion })).toBeNull()
  })

  describe('while Mistral writes', () => {
    const suggestion = aSuggestionView({ state: 'writing', isToReview: true })

    it('gives null for a missing caption', () => {
      expect(find({ suggestion, caption: '' })).toBeNull()
    })

    it('gives another problem', () => {
      const reason = find({ suggestion, caption: '', photos: inTwoGroups })

      expect(reason?.text).toMatch(/^a\.jpg is also tagged/)
    })
  })

  describe('when Mistral failed', () => {
    const aFailed = (key: string | null) =>
      aSuggestionView({ state: 'failed', failure: NO_ANSWER, awaitedKeys: [key], isToReview: true })

    it.each([
      ['caption', null, ''],
      ['alt text', 'photo-1', 'Trams'],
    ])('gives the failure while the %s it was to write is empty', (_, key, caption) => {
      expect(find({ suggestion: aFailed(key), caption })?.text).toBe(NO_ANSWER)
    })

    it('gives the next reason once every text is there', () => {
      const reason = find({ suggestion: aFailed(null), caption: 'Trams' })

      expect(reason?.text).toBe('Review the suggested text')
    })
  })

  it('gives a problem before the review', () => {
    const reason = find({
      suggestion: aSuggestionView({ isToReview: true }),
      caption: 'a'.repeat(21),
    })

    const text = "The caption is 1 character over the server's limit."
    expect(reason).toEqual({ text, isReview: false })
  })

  it('gives the review when nothing else is left', () => {
    const reason = find({ suggestion: aSuggestionView({ isToReview: true }) })

    expect(reason).toEqual({ text: 'Review the suggested text', isReview: true })
  })

  describe('when it left the Queue', () => {
    const removedAt = '2027-01-01T17:00:00.000Z'
    const reason = 'A photo was edited.'
    const queue = { removals: [{ postId: 12, name: '2026-12/trams', reason, removedAt }] }

    it('says so before a problem', () => {
      const text = 'It left the Queue. A photo was edited.'

      expect(find({ caption: '' }, queue)).toEqual({ text, isReview: false })
    })

    it('gives first that the server refused it', () => {
      const delivery = aDelivery({ reason: 'Too long.', fault: 'group' })

      expect(find({ delivery }, queue)?.text).toBe('Not published. Too long.')
    })
  })

  describe('while it is queued', () => {
    const queue = { postIds: [12] }

    it.each([
      aDelivery({ fault: 'server' }),
      aDelivery({ fault: 'access' }),
      aDelivery({ fault: 'group' }),
      aDelivery({ state: 'unknown' }),
    ])('gives null for what the Queue settles: %j', (delivery) => {
      expect(find({ delivery }, queue)).toBeNull()
    })

    it('gives a problem that would stop it', () => {
      expect(find({ caption: '' }, queue)?.text).toBe('Write a caption.')
    })
  })

  it('gives null when nothing needs the user', () => {
    expect(find({ suggestion: aSuggestionView() })).toBeNull()
  })
})
