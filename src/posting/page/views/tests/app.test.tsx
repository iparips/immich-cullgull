import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aServerLimits } from '../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import {
  aGroupView,
  aPostsView,
  aPublishedPostView,
  aQueueView,
} from '../../../testUtils/a-posts-view'
import type { AccountState } from '../../../wire/models/connection-view'
import { ZonedTimes } from '../../zoned-times'
import { App } from '../app'

const anAccount = (state: AccountState) => ({
  username: 'coastal_walks',
  server: 'pixelfed.example',
  expiresAt: '2027-01-12T10:00:00.000Z',
  state,
})

describe('App', () => {
  const renderApp = (fake: ReturnType<typeof aPostsApi>) =>
    render(<App api={fake.api} onApprove={vi.fn()} times={new ZonedTimes('Europe/Paris')} />)
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const type = (value: string) =>
    fireEvent.change(screen.getByLabelText('Server'), { target: { value } })

  afterEach(cleanup)

  it('connects to the server typed when there is no account', async () => {
    const fake = aPostsApi()
    fake.startSignIn.mockReturnValue(new Promise(() => {}))
    renderApp(fake)
    await screen.findByText("Type your server's address, then approve access there.")

    type('photos.example')
    click('Connect')

    expect(fake.startSignIn).toHaveBeenCalledWith('photos.example')
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Connecting' }).disabled).toBe(
      true,
    )
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
  })

  it('shows neither the bar nor the groups when there is no account yet', async () => {
    renderApp(aPostsApi())
    await screen.findByText("Type your server's address, then approve access there.")

    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByLabelText('Album')).toBeNull()
  })

  it.each<[AccountState, string, string]>([
    ['connected', 'Access expires on 12 January 2027 Europe/Paris', 'Connect another account'],
    [
      'expiring',
      'Access expires on 12 January 2027 Europe/Paris. Connect again before then.',
      'Connect again',
    ],
    ['expired', 'Access expired on 12 January 2027 Europe/Paris.', 'Connect again'],
    ['unreadable', 'Cullgull can no longer read its access to this account.', 'Connect again'],
  ])('shows the account, its line and its button when it is %s', async (state, line, button) => {
    renderApp(aPostsApi({ account: anAccount(state) }))

    await screen.findByText('coastal_walks on pixelfed.example')

    expect(screen.getByText(line)).toBeDefined()
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([button])
  })

  it.each([null, anAccount('connected')])(
    'shows why the last sign-in failed: %j',
    async (account) => {
      renderApp(aPostsApi({ account, signInFailure: 'You did not approve access.' }))

      expect((await screen.findByRole('alert')).textContent).toBe('You did not approve access.')
    },
  )

  it('starts a sign-in on the stored server from "Connect again"', async () => {
    const fake = aPostsApi({ account: anAccount('expired') })
    renderApp(fake)
    await screen.findByText('coastal_walks on pixelfed.example')

    click('Connect again')

    expect(fake.startSignIn).toHaveBeenCalledWith('pixelfed.example')
    await screen.findByRole('button', { name: 'Connect again' })
  })

  it('opens the address box from "Connect another account", and closes it from "Cancel"', async () => {
    renderApp(aPostsApi({ account: anAccount('connected') }))
    await screen.findByText('coastal_walks on pixelfed.example')

    click('Connect another account')
    expect(screen.getByLabelText('Server')).toBeDefined()
    click('Cancel')

    expect(screen.queryByLabelText('Server')).toBeNull()
  })

  it("shows a group's post in the history once it is published", async () => {
    window.history.replaceState(null, '', '/#/groups/12')
    const group = aGroupView({ postId: 12, title: 'Trams' })
    const view = aPostsView({ limits: aServerLimits(), groups: [group] })
    const fake = aPostsApi({}, view)
    fake.refresh.mockResolvedValue({
      ...view,
      groups: [],
      history: [aPublishedPostView({ postId: 12, title: 'Trams' })],
    })
    renderApp(fake)

    fireEvent.click(await screen.findByRole('button', { name: 'Refresh' }))

    await screen.findByRole('link', { name: 'Open on Pixelfed' })
    expect(window.location.hash).toBe('#/history/12')
  })

  it('writes times in the zone that is saved in Settings', async () => {
    const times = { weekdays: [1], clockTime: '18:00', timeZone: 'Asia/Tokyo' }
    const view = aPostsView({ limits: aServerLimits(), queue: aQueueView({ times }) })
    renderApp(aPostsApi({ account: anAccount('connected') }, view))

    await screen.findByText('Access expires on 12 January 2027 Asia/Tokyo')
  })
})
