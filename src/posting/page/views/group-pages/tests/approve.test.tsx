import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { anAccountView } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aPhotoView, aQueueView } from '../../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../../testUtils/a-suggestion'
import type { GroupView } from '../../../../wire/models/posts-view'
import type { QueueView } from '../../../../wire/models/queue-view'
import { aDeliveryView, getButton, press } from '../../sending/tests/render-group'
import { anAlbumView, renderPosts } from './render-posts'

const MONDAY = '2027-01-04T17:00:00.000Z'
const WEDNESDAY = '2027-01-06T17:00:00.000Z'
const times = { weekdays: [1, 3], clockTime: '18:00', timeZone: 'Europe/Paris' }
const photos = ['a', 'b'].map((id) => aPhotoView({ assetId: id, preparedKey: `key-${id}` }))

/** Trams, with Boats after it. Two posting times are ahead. */
function aTwoGroupView(queue: Partial<QueueView> = {}, trams: Partial<GroupView> = {}) {
  const groups = [
    aGroupView({ postId: 12, title: 'Trams', ...trams }),
    aGroupView({ postId: 13, title: 'Boats' }),
  ]
  return anAlbumView({
    groups,
    queue: aQueueView({ times, dates: [MONDAY, WEDNESDAY], ...queue }),
  })
}

describe('approving on the page of a group', () => {
  const openTrams = async (view = aTwoGroupView(), account = anAccountView()) => {
    const fake = aPostsApi({ account }, view)
    renderPosts(view, '#/groups/12', fake)
    await screen.findByRole('heading', { name: 'Trams' })
    await screen.findByText(`${account.username} on ${account.server}`)
    return fake
  }
  const queryButton = (name: string) => screen.queryByRole('button', { name })

  afterEach(cleanup)

  it('sends what is on the screen, opens the next group, and says when this one goes out', async () => {
    const fake = await openTrams(aTwoGroupView({}, { photos }))
    fake.approve.mockResolvedValue(aTwoGroupView({ postIds: [12] }))
    expect(screen.getByText(/^Would go out on Mon 4 January 2027/)).toBeDefined()

    fireEvent.change(screen.getByLabelText('Caption'), { target: { value: 'Trams by day' } })
    press('Approve for publication')

    await screen.findByRole('heading', { name: 'Boats' })
    expect(fake.approve).toHaveBeenCalledExactlyOnceWith(12, {
      username: 'ada',
      server: 'pixelfed.example',
      caption: 'Trams by day',
      photos: [
        { assetId: 'a', altText: '', preparedKey: 'key-a' },
        { assetId: 'b', altText: '', preparedKey: 'key-b' },
      ],
    })
    expect(
      screen.getByText('Trams goes out on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1)'),
    ).toBeDefined()
  })

  it.each([
    ['Undo', 1],
    ['Close', 0],
  ])('puts the notice away from "%s", and takes the group out: %i', async (button, count) => {
    const fake = await openTrams()
    fake.approve.mockResolvedValue(aTwoGroupView({ postIds: [12] }))
    press('Approve for publication')
    await screen.findByRole('heading', { name: 'Boats' })

    press(button)

    await waitFor(() => expect(screen.queryByText(/^Trams goes out/)).toBeNull())
    expect(fake.takeOutOfQueue).toHaveBeenCalledTimes(count)
  })

  it('puts the notice away once the group has left the Queue some other way', async () => {
    const fake = await openTrams()
    fake.approve.mockResolvedValue(aTwoGroupView({ postIds: [12] }))
    fake.takeOutOfQueue.mockResolvedValue(aTwoGroupView())
    press('Approve for publication')
    await screen.findByRole('heading', { name: 'Boats' })
    window.location.hash = '#/groups/12'

    fireEvent.click(await screen.findByRole('button', { name: 'Take out of the Queue' }))

    await waitFor(() => expect(screen.queryByText(/^Trams goes out/)).toBeNull())
  })

  it('opens the next group to review, and this one is no longer to review', async () => {
    const toReview = aSuggestionView({ isToReview: true, isCaptionSuggested: true })
    const figs = aGroupView({ postId: 14, title: 'Figs', suggestion: toReview })
    const before = aTwoGroupView({}, { suggestion: toReview })
    const after = aTwoGroupView({ postIds: [12] }, { suggestion: aSuggestionView() })
    const fake = await openTrams({ ...before, groups: [...before.groups, figs] })
    fake.approve.mockResolvedValue({ ...after, groups: [...after.groups, figs] })
    expect(screen.getByText(/1 of 2 groups to review/)).toBeDefined()

    press('Approve for publication')

    await screen.findByRole('heading', { name: 'Figs' })
    expect(screen.getByText(/1 of 1 group to review/)).toBeDefined()
    window.location.hash = '#/groups/12'
    await screen.findByRole('heading', { name: 'Trams' })
    expect(screen.queryByText('Suggested by Mistral. Not reviewed yet.')).toBeNull()
  })

  it.each([
    ['queued', [12], 1],
    ['not queued', [], 0],
  ])('says that another suggestion takes out a group that is %s', async (_, postIds, count) => {
    await openTrams(aTwoGroupView({ postIds }))

    expect(screen.queryAllByText('This takes it out of the Queue.')).toHaveLength(count)
  })

  it('opens the Queue after the last group', async () => {
    const fake = await openTrams(aTwoGroupView({ postIds: [13] }))
    fake.approve.mockResolvedValue(aTwoGroupView({ postIds: [13, 12] }))

    press('Approve for publication')

    await screen.findByRole('link', { name: 'Queue 2', current: 'page' })
  })

  it('shows why the server refused', async () => {
    const fake = await openTrams()
    fake.approve.mockRejectedValue(new Error('This group changed.'))

    press('Approve for publication')

    expect((await screen.findByRole('alert')).textContent).toBe('This group changed.')
  })

  it('is off while a problem is listed', async () => {
    await openTrams(aTwoGroupView({}, { caption: '' }))

    expect(getButton('Approve for publication').disabled).toBe(true)
  })

  it('is off while the photos are reordered', async () => {
    await openTrams(aTwoGroupView({}, { photos }))

    press('Reorder')

    expect(getButton('Approve for publication').disabled).toBe(true)
  })

  it('stays on when access has expired, with "Publish now" off', async () => {
    await openTrams(aTwoGroupView(), anAccountView({ state: 'expired' }))

    const names = ['Approve for publication', 'Publish now']
    expect(names.map((name) => getButton(name).disabled)).toEqual([false, true])
  })

  it('leads to Settings when there are no posting times', async () => {
    await openTrams(aTwoGroupView({ times: null, dates: [] }))

    const link = screen.getByRole('link', { name: 'Choose posting times' })

    expect(link.getAttribute('href')).toBe('#/settings')
  })

  it('takes a queued group out, and says when it goes out', async () => {
    const fake = await openTrams(aTwoGroupView({ postIds: [13, 12] }))
    fake.takeOutOfQueue.mockResolvedValue(aTwoGroupView({ postIds: [13] }))
    expect(screen.getByText(/^Goes out on Wed 6 January 2027/)).toBeDefined()
    expect(queryButton('Approve for publication')).toBeNull()

    press('Take out of the Queue')

    await screen.findByRole('button', { name: 'Approve for publication' })
    expect(fake.takeOutOfQueue).toHaveBeenCalledExactlyOnceWith(12)
  })

  it.each([
    ['server', 0],
    ['absent', 0],
    ['group', 1],
  ] as const)('says that a queued group failed by fault of %s: %i', async (fault, count) => {
    const delivery = aDeliveryView({ state: 'failed', reason: 'No', fault })
    await openTrams(aTwoGroupView({ postIds: [12] }, { delivery }))

    expect(screen.queryAllByText('Not published. No')).toHaveLength(count)
  })

  it('still says that one not queued failed by the server', async () => {
    const delivery = aDeliveryView({ state: 'failed', reason: 'No', fault: 'server' })
    await openTrams(aTwoGroupView({}, { delivery }))

    expect(screen.getByText('Not published. No')).toBeDefined()
  })

  it.each([
    ['publishing', [12]],
    ['publishing', []],
    ['unknown', []],
  ] as const)('offers neither for one that is %s, with %j queued', async (state, postIds) => {
    await openTrams(aTwoGroupView({ postIds }, { delivery: aDeliveryView({ state }) }))

    expect(queryButton('Approve for publication')).toBeNull()
    expect(queryButton('Take out of the Queue')).toBeNull()
  })

  it('offers to take out an unknown one that is queued, beside "Check again"', async () => {
    await openTrams(aTwoGroupView({ postIds: [12] }, { delivery: aDeliveryView() }))

    expect(getButton('Take out of the Queue').disabled).toBe(false)
    expect(getButton('Check again').disabled).toBe(false)
  })

  it('says why a group left the Queue', async () => {
    const reason = 'A photo was edited.'
    const removal = { postId: 12, name: 'Trams', reason, removedAt: MONDAY }
    await openTrams(aTwoGroupView({ removals: [removal] }))

    const text = screen.getByText(/^It left the Queue/)

    expect(text.textContent).toBe(
      'It left the Queue on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1). A photo was edited. Approve it again when it is right.',
    )
    expect(getButton('Approve for publication').disabled).toBe(false)
  })
})
