import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { anAccountView } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aQueueView } from '../../../../testUtils/a-posts-view'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import type { GroupView } from '../../../../wire/models/posts-view'
import type { QueueView, TurnView } from '../../../../wire/models/queue-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'
import { aDeliveryView, getButton, press } from '../../sending/tests/render-group'

const FRIDAY = '2027-01-01T17:00:00.000Z'
const MONDAY = '2027-01-04T17:00:00.000Z'
const WEDNESDAY = '2027-01-06T17:00:00.000Z'
const saved = { weekdays: [1, 3, 5], clockTime: '18:00', timeZone: 'Europe/Paris' }

/** Harbour fog and First frost, in that order, with posting times. */
function aQueuedView(queue: Partial<QueueView> = {}, first: Partial<GroupView> = {}) {
  const groups = [
    aGroupView({ postId: 2, title: 'First frost' }),
    aGroupView({ postId: 1, title: 'Harbour fog', ...first }),
  ]
  const dates = [FRIDAY, MONDAY, WEDNESDAY]
  return anAlbumView({
    groups,
    queue: aQueueView({ postIds: [1, 2], dates, times: saved, ...queue }),
  })
}

describe('QueuePage', () => {
  const openQueue = async (view = aQueuedView(), account = anAccountView()) => {
    const fake = aPostsApi({ account }, view)
    renderPosts(view, '#/queue', fake)
    await screen.findByText(`${account.username} on ${account.server}`)
    await screen.findByRole('link', { name: /^Queue/, current: 'page' })
    return fake
  }
  const readRows = () =>
    screen.getAllByRole('listitem').map((row) => ({
      name: within(row).getByRole('link').textContent,
      when: row.querySelector('.quiet')?.textContent,
    }))
  const openMenu = (title: string) => press(`Change ${title}`)
  const listMenu = () =>
    within(screen.getByRole('dialog'))
      .getAllByRole('button')
      .map(({ textContent }) => textContent)

  afterEach(cleanup)

  it('shows each group with its date, and when the last goes out', async () => {
    await openQueue()

    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Monday, Wednesday and Friday at 18:00 Europe/Paris',
    )
    expect(readRows()).toEqual([
      { name: 'Harbour fog', when: 'Fri 1 January 2027, 18:00 Europe/Paris (UTC+1)' },
      { name: 'First frost', when: 'Mon 4 January 2027, 18:00 Europe/Paris (UTC+1)' },
    ])
    expect(
      screen.getByText(
        '2 groups. The last goes out on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1).',
      ),
    ).toBeDefined()
    expect(screen.getByRole('link', { name: 'Schedule' }).getAttribute('href')).toBe('#/settings')
  })

  it('leads to Settings when there are no posting times', async () => {
    await openQueue(aQueuedView({ times: null, dates: [] }))

    const link = screen.getByRole('link', { name: 'Choose posting times' })

    expect(link.getAttribute('href')).toBe('#/settings')
    expect(screen.getByText('No posting times yet.')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
  })

  it('pauses from "Pause"', async () => {
    const fake = await openQueue()
    fake.pauseQueue.mockResolvedValue(aQueuedView({ pausedBy: 'user', dates: [] }))

    press('Pause')

    await screen.findByText('Paused. Nothing goes out.')
    expect(getButton('Resume')).toBeDefined()
  })

  it.each([
    ['user', /^Paused\. Nothing/],
    ['access', /^Paused, since Cullgull has lost/],
    ['account', /to @ada on pixelfed\.example\.$/],
  ] as const)('says why when paused by %s, and resumes', async (pausedBy, words) => {
    const fake = await openQueue(aQueuedView({ pausedBy, dates: [] }))
    expect(screen.getByText(words)).toBeDefined()
    fake.resumeQueue.mockResolvedValue(aQueuedView())

    press('Resume')

    await screen.findByRole('button', { name: 'Pause' })
  })

  it('says why the server refused', async () => {
    const fake = await openQueue()
    fake.pauseQueue.mockRejectedValue(new Error('Could not pause.'))

    press('Pause')

    expect((await screen.findByRole('alert')).textContent).toBe('Could not pause.')
  })

  describe('the menu of a group', () => {
    it.each([
      ['Move to the front', 'First frost', 'saveQueueOrder', [2, 1]],
      ['Move to the end', 'Harbour fog', 'saveQueueOrder', [2, 1]],
      ['Take out of the Queue', 'Harbour fog', 'takeOutOfQueue', 1],
    ] as const)('sends its request from "%s"', async (item, title, name, argument) => {
      const fake = await openQueue()
      openMenu(title)

      press(item)

      expect(fake[name]).toHaveBeenCalledExactlyOnceWith(argument)
      expect(screen.queryByRole('dialog')).toBeNull()
      await screen.findByRole('button', { name: 'Pause' })
    })

    it('asks before it publishes from "Publish now"', async () => {
      const fake = await openQueue()
      openMenu('Harbour fog')

      press('Publish now')
      const dialog = screen.getByRole('dialog', {
        name: 'Publish Harbour fog to @ada on pixelfed.example now?',
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Publish now' }))

      expect(fake.publish.mock.calls[0][0]).toBe(1)
      await screen.findByRole('button', { name: 'Pause' })
    })

    it('has "Publish now" off without access', async () => {
      await openQueue(aQueuedView(), anAccountView({ state: 'expired' }))

      openMenu('Harbour fog')

      expect(getButton('Publish now').disabled).toBe(true)
    })
  })

  it('shows the problem of a group with no caption, and "Publish now" is off', async () => {
    await openQueue(aQueuedView({}, { caption: '' }))

    openMenu('Harbour fog')

    expect(screen.getByText('Write a caption.').dataset.warns).toBe('true')
    expect(getButton('Publish now').disabled).toBe(true)
  })

  it('shows the progress of a group that is being sent, with no handle and no menu', async () => {
    const progress = { sentPhotos: 1, totalPhotos: 4, isCreating: false }
    const delivery: DeliveryView = aDeliveryView({ state: 'publishing', progress })
    await openQueue(aQueuedView({}, { delivery }))

    expect(readRows()[0]).toEqual({ name: 'Harbour fog', when: 'Sending photo 2 of 4' })
    expect(screen.queryByRole('button', { name: /Harbour fog/ })).toBeNull()
  })

  it('has "Check again" in place of "Publish now" for an unknown group', async () => {
    const reason = 'pixelfed.example did not say whether it made the post.'
    const fake = await openQueue(aQueuedView({}, { delivery: aDeliveryView({ reason }) }))
    expect(screen.getByText(`Unknown. ${reason}`).dataset.warns).toBe('true')

    openMenu('Harbour fog')
    expect(listMenu()).toEqual([
      'Move to the front',
      'Move to the end',
      'Check again',
      'Take out of the Queue',
    ])
    press('Check again')

    expect(fake.checkAgain).toHaveBeenCalledExactlyOnceWith(1)
    await screen.findByRole('button', { name: 'Pause' })
  })

  it('moves a group by its handle with an arrow key', async () => {
    const fake = await openQueue()

    fireEvent.keyDown(getButton('Move Harbour fog'), { key: 'ArrowDown' })

    expect(readRows().map(({ name }) => name)).toEqual(['First frost', 'Harbour fog'])
    expect(fake.saveQueueOrder).toHaveBeenCalledExactlyOnceWith([2, 1])
    await screen.findByRole('button', { name: 'Pause' })
  })

  it('moves a group that is dragged by its handle', async () => {
    const fake = await openQueue()

    fireEvent.pointerDown(getButton('Move Harbour fog'))
    fireEvent.pointerMove(screen.getByRole('link', { name: 'First frost' }))
    expect(fake.saveQueueOrder).not.toHaveBeenCalled()
    fireEvent.pointerUp(window)

    expect(readRows().map(({ name }) => name)).toEqual(['First frost', 'Harbour fog'])
    expect(fake.saveQueueOrder).toHaveBeenCalledExactlyOnceWith([2, 1])
    await screen.findByRole('button', { name: 'Pause' })
  })

  it.each([
    ['2027-01-03T10:00:00.000Z', 1],
    ['2027-05-01T10:00:00.000Z', 0],
  ])('warns of access that expires at %s: %i', async (expiresAt, count) => {
    await openQueue(aQueuedView(), anAccountView({ expiresAt }))

    expect(screen.queryAllByText(/^Access to Pixelfed expires/)).toHaveLength(count)
  })

  it.each([
    ['published', '#/history/7'],
    ['refused', '#/groups/7'],
  ] as const)('links from a latest group that was %s', async (outcome, href) => {
    const turn: TurnView = {
      dueAt: FRIDAY,
      openedAt: FRIDAY,
      nextTryAt: null,
      waitsFor: null,
      trouble: null,
      troubleSince: null,
      outcome,
      postId: 7,
      name: 'Night train',
      endedAt: FRIDAY,
    }
    await openQueue(aQueuedView({ turn }))

    expect(screen.getByRole('link', { name: 'Night train' }).getAttribute('href')).toBe(href)
  })

  it('names a group that left and is not in the album, until "Dismiss"', async () => {
    const reason = 'None of its photos is in the album now.'
    const removal = { postId: 9, name: 'Market day', reason, removedAt: FRIDAY }
    const fake = await openQueue(aQueuedView({ removals: [removal] }))
    fake.dismissRemoval.mockResolvedValue(aQueuedView())
    expect(screen.getByText(/^Market day left the Queue on Fri 1 January/)).toBeDefined()

    press('Dismiss')

    expect(fake.dismissRemoval).toHaveBeenCalledExactlyOnceWith(9)
    await screen.findByRole('button', { name: 'Pause' })
    expect(screen.queryByText(/^Market day/)).toBeNull()
  })
})
