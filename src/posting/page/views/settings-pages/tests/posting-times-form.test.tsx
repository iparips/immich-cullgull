import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aQueueView } from '../../../../testUtils/a-posts-view'
import { ZonedTimes } from '../../../zoned-times'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

const MONDAYS = { weekdays: [1], clockTime: '18:00', timeZone: 'Europe/Paris' }
const savedView = anAlbumView({
  queue: aQueueView({ times: MONDAYS, dates: ['2027-01-04T17:00:00.000Z'] }),
})

describe('PostingTimesForm', () => {
  const openSettings = async (view = anAlbumView()) => {
    const fake = aPostsApi({}, view)
    renderPosts(view, '#/settings', fake)
    await screen.findByRole('heading', { name: 'Schedule' })
    return fake
  }
  const getDay = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name })
  const typeTime = (value: string) =>
    fireEvent.change(screen.getByLabelText('At'), { target: { value } })

  afterEach(cleanup)

  it("shows no day, 18:00 and the browser's zone when nothing is saved", async () => {
    await openSettings()

    const schedule = within(screen.getByRole('region', { name: 'Schedule' }))
    const days = schedule.getAllByRole<HTMLInputElement>('checkbox')
    expect(days.map(({ checked }) => checked)).toEqual(Array.from({ length: 7 }, () => false))
    expect(screen.getByLabelText<HTMLInputElement>('At').value).toBe('18:00')
    expect(screen.getByLabelText<HTMLSelectElement>('Time zone').value).toBe('Europe/Paris')
    expect(screen.queryByText('Saved')).toBeNull()
  })

  it('saves all three when a day is ticked, and shows when the next group goes out', async () => {
    const fake = await openSettings()
    fake.savePostingTimes.mockResolvedValue(savedView)

    fireEvent.click(getDay('Mon'))

    expect(fake.savePostingTimes).toHaveBeenCalledExactlyOnceWith(MONDAYS)
    await screen.findByText('Saved')
    expect(getDay('Mon').checked).toBe(true)
    expect(
      screen.getByText(
        'One group goes out each time. Next: Mon 4 January 2027, 18:00 Europe/Paris (UTC+1).',
      ),
    ).toBeDefined()
  })

  it('saves no day when the only one is ticked off', async () => {
    const fake = await openSettings(savedView)

    fireEvent.click(getDay('Mon'))

    expect(fake.savePostingTimes).toHaveBeenCalledExactlyOnceWith({ ...MONDAYS, weekdays: [] })
  })

  it('saves another zone', async () => {
    const fake = await openSettings(savedView)

    fireEvent.change(screen.getByLabelText('Time zone'), { target: { value: 'Asia/Tokyo' } })

    expect(fake.savePostingTimes).toHaveBeenCalledExactlyOnceWith({
      ...MONDAYS,
      timeZone: 'Asia/Tokyo',
    })
  })

  it("still offers the browser's zone once another is saved", async () => {
    const buildSpy = vi.spyOn(ZonedTimes, 'buildForBrowser')
    buildSpy.mockReturnValue(new ZonedTimes('Mars/Base'))

    await openSettings(savedView)

    const zones = [...screen.getByLabelText<HTMLSelectElement>('Time zone').options]
    expect(zones.map(({ value }) => value)).toEqual(
      expect.arrayContaining(['Mars/Base', 'Europe/Paris']),
    )
    buildSpy.mockRestore()
  })

  it('saves nothing while the time box is empty, and then the time typed', async () => {
    const fake = await openSettings(savedView)

    typeTime('')
    expect(fake.savePostingTimes).not.toHaveBeenCalled()
    typeTime('07:30')

    expect(fake.savePostingTimes).toHaveBeenCalledExactlyOnceWith({
      ...MONDAYS,
      clockTime: '07:30',
    })
  })

  it('says that it was not saved, and why, when refused', async () => {
    const fake = await openSettings()
    fake.savePostingTimes.mockRejectedValue(new Error('Could not reach Cullgull.'))

    fireEvent.click(getDay('Mon'))

    await screen.findByText('Not saved. Could not reach Cullgull.')
    expect(getDay('Mon').checked).toBe(true)
  })
})
