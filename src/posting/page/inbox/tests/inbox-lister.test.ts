import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { anAccountView, aServerLimits } from '../../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView, aPostsView, aQueueView } from '../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../testUtils/a-suggestion'
import { aTurnView } from '../../../testUtils/a-turn-view'
import type { PostsView } from '../../../wire/models/posts-view'
import type { QueueView } from '../../../wire/models/queue-view'
import { ZonedTimes } from '../../zoned-times'
import { InboxLister } from '../inbox-lister'

describe('InboxLister.listLines', () => {
  const listLines = (fields: Partial<PostsView>, account = anAccountView()) =>
    new InboxLister(aServerLimits(), new ZonedTimes('Europe/Paris')).listLines(
      aPostsView(fields),
      account,
    )
  const loosePhotos = ['a', 'b', 'c'].map((id) => aPhoto({ id }))
  const aStray = (tagName: string, photoCount: number) => ({ tagName, photoCount })

  it.each([
    ['expiring', 'Access expires on 1 May 2027 Europe/Paris. Connect again before then.'],
    ['expired', 'Access expired on 1 May 2027 Europe/Paris.'],
    ['unreadable', 'Cullgull can no longer read its access to this account.'],
  ] as const)('puts access that is %s first', (state, reason) => {
    const [first, second] = listLines({ loosePhotos }, anAccountView({ state }))

    expect(first).toEqual({
      title: 'Access to pixelfed.example',
      reason,
      step: { label: 'Connect again', href: null },
      pictureKey: null,
    })
    expect(second.step.href).toBe('#/ungrouped')
  })

  it('has no line for access that is connected', () => {
    expect(listLines({})).toEqual([])
  })

  it('has no line for access that is not read yet', () => {
    const lister = new InboxLister(aServerLimits(), new ZonedTimes('Europe/Paris'))

    expect(lister.listLines(aPostsView(), null)).toEqual([])
  })

  it.each([
    ['none', [], null],
    ['one', [aStray('x', 1)], '1 has a tag that fits no group.'],
    ['two', [aStray('x', 1), aStray('y', 1)], '2 have a tag that fits no group.'],
    ['more than there are', [aStray('x', 2), aStray('y', 2)], '3 have a tag that fits no group.'],
  ])('counts the loose photos, and those with a stray tag: %s', (_, strayTags, reason) => {
    expect(listLines({ loosePhotos, strayTags })).toEqual([
      {
        title: '3 photos in no group',
        reason,
        step: { label: 'Group them', href: '#/ungrouped' },
        pictureKey: null,
      },
    ])
  })

  it.each<[string, Partial<QueueView>, string[], string[]]>([
    ['unsent', { postIds: [1], turn: aTurnView({ outcome: 'unsent' }) }, ['Trams'], []],
    ['paused', { pausedBy: 'access' }, ['The Queue is paused'], []],
    ['empty', { dates: ['2027-01-04T17:00:00.000Z'] }, [], ['The Queue is empty']],
  ])('puts the lines of a Queue that is %s around the loose photos', (_, queue, before, after) => {
    const groups = [aGroupView({ postId: 1, title: 'Trams', caption: '' })]
    const removals = [{ postId: 9, name: 'Figs', reason: 'Gone.', removedAt: '2027-01-01' }]

    const lines = listLines(
      { loosePhotos, groups, queue: aQueueView({ removals, ...queue }) },
      anAccountView({ state: 'expired' }),
    )

    const loose = '3 photos in no group'
    expect(lines.map(({ title }) => title)).toEqual([
      'Access to pixelfed.example',
      ...before,
      loose,
      ...after,
      'Figs',
      'Trams',
    ])
  })

  it('lists the groups that need the user, in order, each with its first photo', () => {
    const photos = [aPhotoView({ preparedKey: 'key-1' }), aPhotoView({ preparedKey: 'key-2' })]
    const groups = [
      aGroupView({ postId: 1, title: 'Trams', caption: '', photos }),
      aGroupView({ postId: 2, suggestion: aSuggestionView() }),
      aGroupView({ postId: 3, photos: [], name: '2026-12/boats' }),
      aGroupView({ postId: 4, suggestion: aSuggestionView({ isToReview: true }) }),
    ]

    const lines = listLines({ groups })

    expect(
      lines.map(({ title, step, pictureKey }) => [title, step.label, step.href, pictureKey]),
    ).toEqual([
      ['Trams', 'Open', '#/groups/1', 'key-1'],
      ['2026-12/boats', 'Open', '#/groups/3', null],
      ['2026-12/trams', 'Review', '#/groups/4', 'key-1'],
    ])
  })
})
